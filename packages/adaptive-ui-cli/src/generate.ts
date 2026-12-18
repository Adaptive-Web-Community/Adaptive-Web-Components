import fs from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import { glob } from "glob";
import {
    generateMarkdownSource,
    type GenerateSlotProperties,
    generateTypeScriptContractSource,
    markdownConvention,
    type OptionalPropertyForm,
    typeScriptContractConvention,
} from "@adaptive-web/adaptive-ui";
import { registerTypeScriptLoader } from "./loader.js";

/**
 * The options of {@link generateContractTypeScript} and {@link generateMarkdown}.
 */
export interface GenerateOptions {
    /**
     * The folder the paths are relative to, and `srcDir` is in. Defaults to the current working directory.
     */
    readonly cwd?: string;

    /**
     * The folder to scan for `*.documentation.ts` modules, relative to `cwd`.
     */
    readonly srcDir: string;

    /**
     * Compare the generated files with those on disk, and write nothing.
     */
    readonly check?: boolean;

    /**
     * Give the generated contract a property for each slot (see `GenerateTypeScriptContractOptions.slotProperties`). Only the contract
     * uses it.
     */
    readonly slotProperties?: GenerateSlotProperties;

    /**
     * How an optional property is written (see `GenerateTypeScriptContractOptions.optionalProperties`). Only the contract uses it.
     * `nullable` when omitted.
     */
    readonly optionalProperties?: OptionalPropertyForm;
}

/**
 * Why a generated file is out of date: it is `missing`, differs from what its documentation generates (`stale`), or no
 * documentation generates it any more (`orphaned`).
 */
export interface GenerateProblem {
    readonly kind: "missing" | "stale" | "orphaned";

    /**
     * The file, relative to `cwd`.
     */
    readonly file: string;
}

/**
 * What a generation did. With `check`, nothing was written or removed, and `problems` lists what is out of date.
 */
export interface GenerateResult {
    /**
     * The number of documentation modules found.
     */
    readonly documented: number;
    readonly problems: readonly GenerateProblem[];
}

/**
 * One kind of generated file, written beside each documentation module.
 */
interface Generator {
    readonly convention: {
        readonly documentationExportName: (moduleBasename: string) => string;
        readonly generatedFileName: (moduleBasename: string) => string;
        readonly moduleBasename: (documentationFileName: string) => string;
    };

    /**
     * Matches the generated files in a folder, to find those that no documentation generates.
     */
    readonly pattern: string;

    /**
     * Whether a documentation has a file generated from it: a contract is generated from one that has a contract section.
     */
    readonly applies: (documentation: Documentation) => boolean;

    /**
     * The source of a generated file. `outputs` has the path of every generated file by documentation id, to
     * import one from another.
     */
    readonly render: (documentation: Documentation, context: RenderContext) => string;
}

/**
 * The documentation modules export, and the generators read, what Adaptive UI's `Documentation` describes.
 * `generateTypeScriptContractSource` and `generateMarkdownSource` take it by structure.
 */
type Documentation = Parameters<typeof generateMarkdownSource>[0];

interface RenderContext {
    /**
     * The module's path relative to `cwd`.
     */
    readonly sourceModule: string;
    readonly outputFile: string;
    readonly outputs: ReadonlyMap<string, string>;
    readonly slotProperties?: GenerateSlotProperties;
    readonly optionalProperties?: OptionalPropertyForm;
}

/**
 * The specifier of a generated module, from the generated module that imports it.
 */
function moduleSpecifier(from: string, to: string): string {
    const relative = path.relative(path.dirname(from), to).split(path.sep).join("/");
    return (relative.startsWith(".") ? relative : `./${relative}`).replace(/\.ts$/, ".js");
}

const contracts: Generator = {
    convention: typeScriptContractConvention,
    pattern: "**/*.contract.generated.ts",
    applies: (documentation) => documentation.contract !== undefined,
    render: (documentation, { sourceModule, outputFile, outputs, slotProperties, optionalProperties }) => {
        const { contract } = documentation;
        if (contract === undefined) {
            throw new Error(`The documentation "${documentation.id}" has no contract section.`);
        }
        return generateTypeScriptContractSource(
            { ...documentation, contract },
            {
                sourceModule,
                slotProperties,
                optionalProperties,
                includeModules: Object.fromEntries(
                    (contract.include ?? []).flatMap((included) => {
                        const output = outputs.get(included.id);
                        return output === undefined ? [] : [[included.id, moduleSpecifier(outputFile, output)]];
                    }),
                ),
            },
        );
    },
};

const markdown: Generator = {
    convention: markdownConvention,
    pattern: "**/*.documentation.generated.md",
    applies: () => true,
    render: (documentation, { sourceModule }) => generateMarkdownSource(documentation, { sourceModule }),
};

async function load(modulePath: string, exportName: string): Promise<Documentation> {
    const documentationModule = (await import(pathToFileURL(modulePath).href)) as Record<string, unknown>;
    const documentation = documentationModule[exportName];
    if (typeof documentation !== "object" || documentation === null) {
        throw new Error(`Export "${exportName}" was not found on ${modulePath}.`);
    }
    return documentation as Documentation;
}

// Only a file that says it is generated is removed, so a file that matches the pattern by chance is left alone.
const generatedMarker = "Do not edit directly.";

async function generate(generator: Generator, options: GenerateOptions): Promise<GenerateResult> {
    const cwd = path.resolve(options.cwd ?? process.cwd());
    const srcDir = path.resolve(cwd, options.srcDir);
    const fromCwd = (file: string) => path.relative(cwd, file).split(path.sep).join("/");

    const modules = (await glob("**/*.documentation.{ts,js,mts,mjs}", { cwd: srcDir, ignore: "**/node_modules/**" }))
        .sort()
        .map((file) => path.resolve(srcDir, file));
    if (modules.length > 0) {
        await registerTypeScriptLoader();
    }

    // Load them all first: a contract that includes another imports the module generated from it.
    const loaded = await Promise.all(
        modules.map(async (modulePath) => {
            const basename = generator.convention.moduleBasename(path.basename(modulePath));
            return {
                modulePath,
                outputFile: path.resolve(path.dirname(modulePath), generator.convention.generatedFileName(basename)),
                documentation: await load(modulePath, generator.convention.documentationExportName(basename)),
            };
        }),
    );
    const documented = loaded.filter(({ documentation }) => generator.applies(documentation));
    const outputs = new Map(documented.map(({ documentation, outputFile }) => [documentation.id, outputFile]));

    const problems: GenerateProblem[] = [];
    for (const { modulePath, outputFile, documentation } of documented) {
        const source = generator.render(documentation, {
            sourceModule: fromCwd(modulePath),
            outputFile,
            outputs,
            slotProperties: options.slotProperties,
            optionalProperties: options.optionalProperties,
        });
        const current = await fs.readFile(outputFile, "utf8").catch(() => undefined);
        if (current === source) {
            continue;
        }
        if (options.check) {
            problems.push({ kind: current === undefined ? "missing" : "stale", file: fromCwd(outputFile) });
        } else {
            await fs.writeFile(outputFile, source);
        }
    }

    const expected = new Set(documented.map(({ outputFile }) => outputFile));
    for (const file of await glob(generator.pattern, { cwd: srcDir, ignore: "**/node_modules/**" })) {
        const generated = path.resolve(srcDir, file);
        if (!expected.has(generated) && (await fs.readFile(generated, "utf8")).includes(generatedMarker)) {
            if (options.check) {
                problems.push({ kind: "orphaned", file: fromCwd(generated) });
            } else {
                await fs.rm(generated);
            }
        }
    }

    return { documented: documented.length, problems };
}

/**
 * Writes `<name>.contract.generated.ts` beside every `<name>.documentation.ts` under `srcDir`, and removes those
 * whose documentation is gone.
 */
export function generateContractTypeScript(options: GenerateOptions): Promise<GenerateResult> {
    return generate(contracts, options);
}

/**
 * Writes `<name>.documentation.generated.md` beside every `<name>.documentation.ts` under `srcDir`, and removes those
 * whose documentation is gone.
 */
export function generateMarkdown(options: GenerateOptions): Promise<GenerateResult> {
    return generate(markdown, options);
}
