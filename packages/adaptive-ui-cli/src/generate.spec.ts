import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { expect } from "chai";
import { generateContractTypeScript, generateMarkdown } from "./generate.js";

// The fixtures are in `dist`, which is ignored, and below the package, so they resolve `@adaptive-web/adaptive-ui`.
const scratch = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "spec-");

const documentation = (name: string, body: string, imports = "") =>
    `import { defineDocumentation } from "@adaptive-web/adaptive-ui";\n${imports}\nexport const ${name}Documentation = defineDocumentation({\n    id: "${name}",\n    definition: "The ${name}.",\n    structure: {},\n${body}\n});\n`;

const base = documentation("base", `    contract: { properties: [{ id: "size", kind: "string" }], slots: [] },`);

// Includes the base through an import without an extension, which Node alone doesn't resolve.
const child = documentation(
    "child",
    `    contract: { include: [{ id: "base", contract: baseDocumentation.contract }], properties: [], slots: [] },`,
    `import { baseDocumentation } from "../base/base.documentation";`,
);

describe("generating from documentation", () => {
    let dir: string;
    const read = (file: string) => fs.readFile(path.join(dir, file), "utf8");
    const exists = (file: string) =>
        fs.access(path.join(dir, file)).then(
            () => true,
            () => false,
        );
    const write = async (file: string, content: string) => {
        await fs.mkdir(path.dirname(path.join(dir, file)), { recursive: true });
        await fs.writeFile(path.join(dir, file), content);
    };

    beforeEach(async () => {
        dir = await fs.mkdtemp(scratch);
        await write("src/base/base.documentation.ts", base);
        await write("src/child/child.documentation.ts", child);
    });

    afterEach(async () => {
        await fs.rm(dir, { recursive: true, force: true });
    });

    describe("generateContractTypeScript", () => {
        it("should write a contract beside each documentation, which extends the one it includes", async () => {
            const result = await generateContractTypeScript({ cwd: dir, srcDir: "src" });

            expect(result).to.deep.equal({ documented: 2, problems: [] });
            expect(await read("src/base/base.contract.generated.ts")).to.include("export interface BaseContract");
            const generated = await read("src/child/child.contract.generated.ts");
            expect(generated).to.include(
                'import { BaseDefaults, type BaseContract } from "../base/base.contract.generated.js";',
            );
            expect(generated).to.include("...BaseDefaults,");
            expect(generated).to.include("export interface ChildContract extends BaseContract");
            expect(generated).to.include("generated from src/child/child.documentation.ts");
        });

        it("should skip a documentation without a contract section", async () => {
            await write("src/plain/plain.documentation.ts", documentation("plain", ""));

            const result = await generateContractTypeScript({ cwd: dir, srcDir: "src" });

            expect(result.documented).to.equal(2);
            expect(await exists("src/plain/plain.contract.generated.ts")).to.equal(false);
        });

        it("should remove the contract of a documentation that is gone, and leave a file it didn't generate", async () => {
            await generateContractTypeScript({ cwd: dir, srcDir: "src" });
            await fs.rm(path.join(dir, "src/child"), { recursive: true });
            await write("src/other/mine.contract.generated.ts", "export const mine = 1;\n");
            await write("src/child/child.contract.generated.ts", await read("src/base/base.contract.generated.ts"));

            await generateContractTypeScript({ cwd: dir, srcDir: "src" });

            expect(await exists("src/child/child.contract.generated.ts")).to.equal(false);
            expect(await exists("src/other/mine.contract.generated.ts")).to.equal(true);
            expect(await exists("src/base/base.contract.generated.ts")).to.equal(true);
        });

        describe("with check", () => {
            it("should pass when the files are up to date", async () => {
                await generateContractTypeScript({ cwd: dir, srcDir: "src" });

                const result = await generateContractTypeScript({ cwd: dir, srcDir: "src", check: true });

                expect(result.problems).to.deep.equal([]);
            });

            it("should report a missing, stale and orphaned file, and write nothing", async () => {
                await generateContractTypeScript({ cwd: dir, srcDir: "src" });
                const stale = (await read("src/base/base.contract.generated.ts")) + "// edited\n";
                await write("src/base/base.contract.generated.ts", stale);
                await fs.rm(path.join(dir, "src/child/child.contract.generated.ts"));
                const orphan = await read("src/base/base.contract.generated.ts");
                await write("src/gone/gone.contract.generated.ts", orphan);

                const result = await generateContractTypeScript({ cwd: dir, srcDir: "src", check: true });

                expect(result.problems).to.have.deep.members([
                    { kind: "stale", file: "src/base/base.contract.generated.ts" },
                    { kind: "missing", file: "src/child/child.contract.generated.ts" },
                    { kind: "orphaned", file: "src/gone/gone.contract.generated.ts" },
                ]);
                expect(await read("src/base/base.contract.generated.ts")).to.equal(stale);
                expect(await exists("src/child/child.contract.generated.ts")).to.equal(false);
                expect(await exists("src/gone/gone.contract.generated.ts")).to.equal(true);
            });
        });
    });

    describe("generateMarkdown", () => {
        it("should write the Markdown beside each documentation", async () => {
            const result = await generateMarkdown({ cwd: dir, srcDir: "src" });

            expect(result).to.deep.equal({ documented: 2, problems: [] });
            const generated = await read("src/child/child.documentation.generated.md");
            expect(generated).to.include("This file is generated from src/child/child.documentation.ts");
            expect(generated).to.include("# Child");
        });

        it("should report a missing file with check", async () => {
            const result = await generateMarkdown({ cwd: dir, srcDir: "src", check: true });

            expect(result.problems.map(({ kind }) => kind)).to.deep.equal(["missing", "missing"]);
            expect(await exists("src/child/child.documentation.generated.md")).to.equal(false);
        });
    });
});
