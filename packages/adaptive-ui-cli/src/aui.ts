import path from "path";
import fs from "fs";
import fsp from "fs/promises";
import { createRequire } from "module";
import { pathToFileURL } from "url";
import { matcher } from "matcher";
import * as prettier from "prettier";
import { Command } from "commander";
import { kebabCase } from "change-case";
import { deepmerge } from "deepmerge-ts";
import { glob } from "glob";
import postcss, { type Processor } from "postcss";
import postcssMergeLonghand from "postcss-merge-longhand";
import postcssMergeRules from "postcss-merge-rules";
import postcssMergeBorderRadius from "postcss-merge-border-radius";
import {
    compileStyleRules,
    type CompileStyleSheet,
    type Contract,
    type CssSelectors,
    jsonToStyleSheet,
    resolveCssSelectors,
    type SerializableAnatomy,
    type SerializableAnatomyWithImports,
    type SerializableTokenOnFill,
    serializeTokenOnFill,
} from "@adaptive-web/adaptive-ui";
import { referenceCompileContext } from "@adaptive-web/adaptive-ui/reference";
import { generateContractTypeScript, generateMarkdown, type GenerateOptions, type GenerateResult } from "./generate.js";
import { registerTypeScriptLoader } from "./loader.js";

const context = referenceCompileContext();

const program = new Command();

program
    .name("aui")
    .description("CLI for Adaptive UI");

const successColor = "\x1b[32m";
const failColor = "\x1b[31m";
const warnColor = "\x1b[33m";

const compileWarn = (message: string) => {
    console.warn(warnColor, message);
};

function generateCommand(
    name: string,
    description: string,
    generate: (options: GenerateOptions) => Promise<GenerateResult>,
) {
    program.command(`${name} <srcDir>`)
        .description(description)
        .option("--check", "Write nothing, and fail when a generated file is missing, stale or has no documentation.")
        .action(async (srcDir: string, args: { check?: boolean }) => {
            await reportGenerated(name, srcDir, args.check, await generate({ srcDir, check: args.check }));
        });
}

function reportGenerated(name: string, srcDir: string, check: boolean | undefined, { documented, problems }: GenerateResult) {
    if (problems.length > 0) {
        for (const { kind, file } of problems) {
            console.error(failColor, `${kind}: ${file}`);
        }
        console.error(failColor, `Run \`aui ${name} ${srcDir}\` and commit.`);
        process.exitCode = 1;
    } else {
        console.log(successColor, check ? `${documented} documentation modules, generated files are up to date.` : `${documented} documentation modules generated.`);
    }
}

program.command("generate-contract-typescript <srcDir>")
    .description("Generate the TypeScript contract of each documentation module under <srcDir> (<name>.contract.generated.ts)")
    .option("--check", "Write nothing, and fail when a generated file is missing, stale or has no documentation.")
    .option("--slot-properties", "Give the contract an optional property for each slot, typed by its `TSlot` parameter: `slot` and the slot id in PascalCase (`slotStart`).")
    .option("--slot-property-prefix <prefix>", "The prefix of the property of a slot, with --slot-properties.")
    .option("--default-slot-property <name>", "The property of the default slot (`children`), with --slot-properties. The prefix and `Default` when omitted.")
    .option("--optional-properties <form>", "How an optional property is written: nullable (name: string | null, the default) or optional (name?: string).")
    .action(async (srcDir: string, args: { check?: boolean; slotProperties?: boolean; slotPropertyPrefix?: string; defaultSlotProperty?: string; optionalProperties?: string }) => {
        if ((args.slotPropertyPrefix !== undefined || args.defaultSlotProperty !== undefined) && args.slotProperties !== true) {
            console.error(failColor, "--slot-property-prefix and --default-slot-property need --slot-properties.");
            process.exit(1);
        }
        if (args.optionalProperties !== undefined && args.optionalProperties !== "nullable" && args.optionalProperties !== "optional") {
            console.error(failColor, '--optional-properties is "nullable" or "optional".');
            process.exit(1);
        }
        await reportGenerated(
            "generate-contract-typescript",
            srcDir,
            args.check,
            await generateContractTypeScript({
                srcDir,
                check: args.check,
                slotProperties:
                    args.slotProperties === true ? { prefix: args.slotPropertyPrefix, defaultProperty: args.defaultSlotProperty } : undefined,
                optionalProperties: args.optionalProperties,
            }),
        );
    });
generateCommand(
    "generate-markdown",
    "Generate the Markdown of each documentation module under <srcDir> (<name>.documentation.generated.md)",
    generateMarkdown,
);

program.command("compile-style <inFile> <outFile>")
    .description("Compile a single AUI stylesheet")
    .option("-c <name>, --selectors <name>", "The name of the CSS selectors export. This option supports wildcards.", "*Selectors")
    .option("--structure <name>", "The name of the structure export. This option supports wildcards.", "*Structure")
    .option("-s <name>, --styles <name>", "The name of the styles export. This option supports wildcards.", "styles")
    .option("--components <module>", "Module that exports each component's documentation and selectors. A rules file `button.styles.rules` uses `buttonDocumentation` and `buttonSelectors`.")
    .option("--on-fills <file>", "Write the values on a fill of the compiled styles to a JSON file, for the CSS of the tokens of each scope.")
    .action(async (inFile, outFile, exportNames: { c: string; structure: string; s: string; components?: string; onFills?: string }) => {
        await registerTypeScriptLoader();
        const cwd = process.cwd();
        const inFilePath = path.resolve(cwd, inFile);
        const outFilePath = path.resolve(cwd, outFile);

        ensureFileExists(inFilePath);

        const components = exportNames.components === undefined ? undefined : await loadComponents(exportNames.components);
        const { css, onFills } = await compileFile(inFilePath, exportNames.s, exportNames.c, exportNames.structure, components, outFilePath);

        writeStyleFile(css, outFilePath);
        writeOnFillsFile(onFills, exportNames.onFills);
        process.exit(0);
    });

program.command("compile-styles <glob>")
    .description("")
    .option("-c <name>, --selectors <name>", "The name of the CSS selectors exports. This option supports wildcards.", "*Selectors")
    .option("--structure <name>", "The name of the structure exports. This option supports wildcards.", "*Structure")
    .option("-s <name>, --styles <name>", "The name of the styles exports. This option supports wildcards.", "styles")
    .option("--components <module>", "Module that exports each component's documentation and selectors. A rules file `button.styles.rules` uses `buttonDocumentation` and `buttonSelectors`.")
    .option("-e <extension>, --extension <extension>", "The file extension of the file to write.", ".css")
    .option("--out-dir <dir>", "Write the stylesheets into this directory. Beside each source file when omitted.")
    .option("--on-fills <file>", "Write the values on a fill of the compiled styles to a JSON file, for the CSS of the tokens of each scope.")
    .action(async (globPath, args: { c: string; structure: string; s: string; components?: string; e: string; outDir?: string; onFills?: string }) => {
        await registerTypeScriptLoader();
        const paths = await glob(globPath, { absolute: true });
        const components = args.components === undefined ? undefined : await loadComponents(args.components);
        const planned: { inFilePath: string; outFilePath: string }[] = [];
        const claimed = new Map<string, string>();

        for (const inFilePath of paths) {
            ensureFileExists(inFilePath);
            const anatomyName = isJsonAnatomyFile(inFilePath) ? (await readJsonAnatomyWithImports(inFilePath)).name : undefined;
            if (isJsonAnatomyFile(inFilePath) && !anatomyName) {
                console.warn(warnColor, `Skipping ${inFilePath}: JSON anatomy has no name property.`);
                continue;
            }
            const outFilePath = resolveStylesheetOutputPath(inFilePath, args.e, args.outDir, anatomyName);
            const previous = claimed.get(outFilePath);
            if (previous !== undefined) {
                console.error(failColor, `${outFilePath} would be written by ${previous} and ${inFilePath}.`);
                process.exit(1);
            }
            claimed.set(outFilePath, inFilePath);
            planned.push({ inFilePath, outFilePath });
        }

        const onFills: SerializableTokenOnFill[] = [];
        await Promise.all(planned.map(async ({ inFilePath, outFilePath }) => {
            const compiled = await compileFile(inFilePath, args.s, args.c, args.structure, components, outFilePath);
            writeStyleFile(compiled.css, outFilePath);
            onFills.push(...compiled.onFills);
        }));

        writeOnFillsFile(onFills, args.onFills);
        process.exit(0);
    });

program.command("compile-json-anatomy <anatomyPath>")
    .description("Compile a stylesheet from a JSON anatomy")
    .option("--on-fills <file>", "Write the values on a fill of the compiled styles to a JSON file, for the CSS of the tokens of each scope.")
    .action(async (jsonPath: string, args: { onFills?: string }) => {
        const jsonData = await readJsonAnatomyWithImports(jsonPath);
        const styles = jsonToStyleSheet(jsonData, context, compileWarn);
        const outFilePath = resolveStylesheetOutputPath(jsonPath, ".css", undefined, jsonData.name);
        const { css, onFills } = await compileStylesheet(styles, jsonPath, outFilePath);

        writeOnFillsFile(onFills, args.onFills, false);
        process.stdout.write(css);
        process.stdout.end();
    });

program.parse();

function ensureFileExists(inFilePath: string) {
    try {
        fs.statSync(inFilePath);
    } catch {
        console.warn(failColor, `File not found: ${inFilePath}`);
        process.exit(1);
    }
}

function isStylesRulesFile(inFilePath: string): boolean {
    return /\.styles\.rules\.(js|mjs|cjs|ts|mts|cts)$/.test(path.basename(inFilePath));
}

/** The stylesheet name: a JSON anatomy's name, the component of a `*.styles.rules` file, or the source file's directory. */
function outputStem(inFilePath: string, anatomyName?: string): string {
    if (anatomyName !== undefined) {
        return kebabCase(anatomyName);
    }
    if (isStylesRulesFile(inFilePath)) {
        return kebabCase(componentBaseName(inFilePath));
    }
    return kebabCase(stylesheetName(inFilePath));
}

function resolveStylesheetOutputPath(inFilePath: string, extension: string, outDir?: string, anatomyName?: string): string {
    const fileName = `${outputStem(inFilePath, anatomyName)}${extension}`;
    if (outDir !== undefined) {
        return path.resolve(process.cwd(), outDir, fileName);
    }
    return path.resolve(path.dirname(inFilePath), fileName);
}

function stylesheetName(inFilePath: string): string {
    return path.basename(path.dirname(inFilePath));
}

function isJsonAnatomyFile(inFilePath: string): boolean {
    return inFilePath.toLowerCase().endsWith(".json");
}

async function readJsonAnatomyWithImports(jsonPath: string): Promise<SerializableAnatomyWithImports> {
    const data = (await fsp.readFile(jsonPath)).toString();
    let jsonData = JSON.parse(data) as SerializableAnatomyWithImports;

    if (jsonData.imports) {
        for (const imp of jsonData.imports) {
            const impWithExt = imp.toLowerCase().endsWith(".json") ? imp : `${imp}.json`;
            const impFilePath = path.format({ ...path.parse(path.join(path.parse(jsonPath).dir, impWithExt)) });
            const impData = (await fsp.readFile(impFilePath)).toString();
            const impJsonData = JSON.parse(impData) as SerializableAnatomy;

            for (const part in impJsonData.parts) {
                if (impJsonData.parts.hasOwnProperty(part)) {
                    if (impJsonData.parts[part] === "") {
                        delete impJsonData.parts[part];
                    }
                }
            }

            jsonData = deepmerge(jsonData, impJsonData);
        }
    }

    return jsonData;
}

/** Puts a custom property Prettier split across lines back on one line, leaving every other break as formatted. */
function customPropertiesOnOneLine(css: string): string {
    return css.replace(/var\(\s*([^)]*?)\s*\)/g, (_, name: string) => `var(${name.trim()})`);
}

function createGeneratedStylesheetHeader(inFilePath: string, outFilePath: string): string {
    const sourcePath = path.relative(path.dirname(outFilePath), inFilePath);

    return `/* This file is generated by Adaptive UI from ${sourcePath}. Do not edit directly. */\n`;
}

// The CSS of a stylesheet, and the values on a fill that it refers to, as data for the CSS of the tokens of each scope.
async function compileStylesheet(
    styles: CompileStyleSheet,
    inFilePath: string,
    outFilePath: string,
): Promise<{ css: string; onFills: SerializableTokenOnFill[] }> {
    const compiled = compileStyleRules(styles, context);
    const formatted = customPropertiesOnOneLine(await prettier.format(compiled.css, { filepath: outFilePath }));
    const minified = await mergeCSSRules(formatted);

    return {
        css: createGeneratedStylesheetHeader(inFilePath, outFilePath) + minified,
        onFills: compiled.onFills.map(value => serializeTokenOnFill(value)),
    };
}

// `button.styles.rules.js` is the component `button`; `accordion-item.styles.rules.js` is `accordionItem`.
function componentBaseName(filePath: string): string {
    const base = path.basename(filePath).replace(/\.styles\.rules\.(js|mjs|cjs|ts|mts|cts)$/, "");
    return base.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

// The selectors of every component documentation, by documentation id, for the conditions a contract includes.
function selectorsById(components: Record<string, unknown>): Record<string, CssSelectors> {
    const byId: Record<string, CssSelectors> = {};
    for (const [name, value] of Object.entries(components)) {
        const base = name.endsWith("Documentation") ? name.slice(0, -"Documentation".length) : undefined;
        const selectors = base === undefined ? undefined : components[`${base}Selectors`];
        if (selectors !== undefined) {
            byId[(value as { id: string }).id] = selectors as CssSelectors;
        }
    }
    return byId;
}

async function loadComponents(specifier: string): Promise<Record<string, unknown>> {
    const fromCaller = createRequire(path.join(process.cwd(), "package.json"));
    const resolved = fromCaller.resolve(specifier);
    return import(pathToFileURL(resolved).href) as Promise<Record<string, unknown>>;
}

async function compileFile(
    inFilePath: string,
    stylesName: string,
    selectorsName: string,
    structureName: string,
    components: Record<string, unknown> | undefined,
    outFilePath?: string,
): Promise<{ css: string; anatomyName: string; onFills: SerializableTokenOnFill[] }> {
    ensureFileExists(inFilePath);

    const { dir, name } = path.parse(inFilePath);
    const formatPath = outFilePath ?? path.format({ dir, name, ext: ".css" });
    let styles: CompileStyleSheet;
    let resolvedAnatomyName: string;

    if (isJsonAnatomyFile(inFilePath)) {
        const jsonData = await readJsonAnatomyWithImports(inFilePath);
        resolvedAnatomyName = jsonData.name;
        styles = jsonToStyleSheet(jsonData, context, compileWarn);
    } else {
        const module = await import(pathToFileURL(inFilePath).href);
        const exportKeys = Object.keys(module);
        const matched = (pattern: string, kind: string): string => {
            const names = matcher(exportKeys, pattern);
            if (names.length === 0) {
                console.error(failColor, `No ${kind} for export matching '${pattern}'.`);
                process.exit(1);
            } else if (names.length > 1) {
                console.warn(
                    warnColor,
                    `Multiple exports for ${kind} found in ${inFilePath}.\nConsider re-naming exports or fixing the matcher '${pattern}'.`,
                );
            }
            return names[0];
        };

        const rules = module[matched(stylesName, "style rules")];
        if (components === undefined) {
            styles = {
                rules,
                structure: module[matched(structureName, "structure")],
                selectors: module[matched(selectorsName, "CSS selectors")],
            };
        } else {
            const base = componentBaseName(inFilePath);
            const documentation = components[`${base}Documentation`] as
                | { id: string; structure?: unknown; contract?: Contract }
                | undefined;
            const selectors = components[`${base}Selectors`] as CssSelectors | undefined;
            if (documentation?.structure === undefined || selectors === undefined) {
                console.error(failColor, `No ${base}Documentation.structure or ${base}Selectors for ${inFilePath}.`);
                process.exit(1);
            }
            styles = {
                rules,
                structure: documentation.structure as CompileStyleSheet["structure"],
                selectors:
                    documentation.contract === undefined
                        ? selectors
                        : resolveCssSelectors(
                              { id: documentation.id, contract: documentation.contract },
                              selectors,
                              selectorsById(components),
                          ),
            };
        }
        resolvedAnatomyName = stylesheetName(inFilePath);
    }

    const { css, onFills } = await compileStylesheet(styles, inFilePath, formatPath);

    return { css, anatomyName: resolvedAnatomyName, onFills };
}

function writeOnFillsFile(onFills: SerializableTokenOnFill[], outFilePath: string | undefined, report = true) {
    if (outFilePath === undefined) {
        return;
    }
    const byKey = new Map(onFills.map(value => [JSON.stringify(value), value]));
    const sorted = [...byKey.values()].sort((a, b) => `${a.token} ${a.fill}`.localeCompare(`${b.token} ${b.fill}`));
    const filePath = path.resolve(process.cwd(), outFilePath);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(sorted, null, 2) + "\n", { encoding: "utf8" });
    if (report) {
        console.log(successColor, `${filePath} written with ${sorted.length} values on a fill.`);
    }
}

function writeStyleFile(data: string, outFilePath: string) {
    try {
        fs.statSync(outFilePath);
    } catch {
        fs.mkdirSync(path.parse(outFilePath).dir, { recursive: true });
    }

    fs.writeFileSync(outFilePath, data, { encoding: "utf8" });
    console.log(successColor, `${outFilePath} compiled successfully.`);
}

let minifier: null | Processor = null;
async function mergeCSSRules(cssFileData: string): Promise<string> {
    if (minifier === null) {
        minifier = postcss([postcssMergeRules(), postcssMergeLonghand(), postcssMergeBorderRadius()]);
    }

    return await (await minifier.process(cssFileData, { from: "src.css", to: "dist.css" })).toString();
}
