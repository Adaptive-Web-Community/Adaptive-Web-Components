import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "chai";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const aui = path.join(packageRoot, "bin/aui.js");

// A documentation package of TypeScript, and style rules in another directory that import it. The rules also import a
// sibling through a `.js` specifier that is the TypeScript source.
const documentation = `export const partId = "root";
export const buttonDocumentation = { structure: { parts: { root: {} } } };
export const buttonSelectors = { partSelectors: { root: ":host" }, conditionSelectors: {} };
`;

const layout = `export const display = "block";\n`;

const rules = `import { partId } from "@fixture/docs";
import { display } from "./layout.js";

export const styleRules = [{ target: { part: partId }, properties: { display } }];
`;

const legacyRules = `export const styleRules = [{ properties: { display: "flex" } }];
export const legacyStructure = { parts: {} };
export const legacySelectors = { partSelectors: {}, conditionSelectors: {} };
`;

describe("compiling style rules from TypeScript", () => {
    let dir: string;

    beforeEach(async () => {
        dir = await fs.mkdtemp(path.join(os.tmpdir(), "aui-compile-"));
        await fs.writeFile(path.join(dir, "package.json"), "{ \"type\": \"module\" }\n");
        await fs.mkdir(path.join(dir, "docs"), { recursive: true });
        await fs.writeFile(path.join(dir, "docs/package.json"), JSON.stringify({
            name: "@fixture/docs",
            type: "module",
            exports: { ".": "./index.ts" },
        }));
        await fs.writeFile(path.join(dir, "docs/index.ts"), documentation);
        await fs.mkdir(path.join(dir, "node_modules/@fixture"), { recursive: true });
        await fs.symlink(path.join(dir, "docs"), path.join(dir, "node_modules/@fixture/docs"));
        await fs.mkdir(path.join(dir, "rules"), { recursive: true });
        await fs.writeFile(path.join(dir, "rules/layout.ts"), layout);
        await fs.writeFile(path.join(dir, "rules/button.styles.rules.ts"), rules);
        await fs.writeFile(path.join(dir, "rules/legacy.styles.rules.js"), legacyRules);
    });

    afterEach(() => fs.rm(dir, { recursive: true, force: true }));

    function run(args: string[]): void {
        const result = spawnSync(process.execPath, [aui, ...args], { cwd: dir, encoding: "utf8" });
        expect(result.status, `${result.stdout}\n${result.stderr}`).to.equal(0);
    }

    it("loads a TypeScript rules file that imports another package, and writes the stylesheet beside it", async () => {
        run(["compile-styles", "rules/button.styles.rules.ts", "-s", "styleRules", "--components", "@fixture/docs"]);

        const css = await fs.readFile(path.join(dir, "rules/button.css"), "utf8");
        expect(css).to.include("display: block");
        expect(css).to.include("button.styles.rules.ts");
    });

    it("writes the stylesheets into --out-dir, including a JavaScript rules file", async () => {
        run([
            "compile-styles",
            "rules/button.styles.rules.ts",
            "-s", "styleRules",
            "--components", "@fixture/docs",
            "--out-dir", "css",
        ]);
        run([
            "compile-styles",
            "rules/legacy.styles.rules.js",
            "-s", "styleRules",
            "-c", "legacySelectors",
            "--structure", "legacyStructure",
            "--out-dir", "css",
        ]);

        expect(await fs.readFile(path.join(dir, "css/button.css"), "utf8")).to.include("display: block");
        expect(await fs.readFile(path.join(dir, "css/legacy.css"), "utf8")).to.include("display: flex");
        await fs.access(path.join(dir, "rules/button.css")).then(
            () => { throw new Error("button.css was written beside the source"); },
            () => undefined,
        );
    });
});
