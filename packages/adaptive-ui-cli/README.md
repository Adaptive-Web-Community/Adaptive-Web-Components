# @adaptive-web/adaptive-ui-cli

Command-line tools to compile Adaptive UI style rules to CSS, and to generate files from its documentation.

## Install

```bash
npm install --save-dev @adaptive-web/adaptive-ui-cli
```

The CLI depends on `@adaptive-web/adaptive-ui` for the compile API and on its `reference` entry for the reference design system.

## Commands

- **`aui compile-style <inFile> <outFile>`** — Compile a single module that exports style rules, and a structure and CSS selectors (or those two from `--components`).
- **`aui compile-styles <glob>`** — Compile every matching module, or a JSON anatomy (deprecated).
- **`aui generate-contract-typescript <srcDir> [--check]`**: write `<name>.contract.generated.ts` beside every `<name>.documentation.ts` under `<srcDir>`.
- **`aui generate-markdown <srcDir> [--check]`**: write `<name>.documentation.generated.md` beside them.
- **`aui compile-json-anatomy <anatomyPath>`** — Compile a JSON anatomy and write CSS to stdout. Deprecated.

Use `--selectors`, `--structure`, and `--styles` to match export names (wildcards supported). `--components <module>` loads `<name>Documentation` and `<name>Selectors` from that module instead, named from a `*.styles.rules` file (`button.styles.rules` uses `buttonDocumentation` and `buttonSelectors`). That module can be a separate package from the rules. With `--on-fills <file>`, the CLI writes the values on a fill of the compiled styles as JSON for token CSS. `compile-styles` writes each stylesheet beside its source file. `--out-dir <dir>` writes them into that directory instead, one file per component (`button.css`).

The rules file and `--components` can be TypeScript. The command registers [tsx](https://tsx.is), as the generate commands do, so don't pass `--import tsx`. A rules package can import the documentation package, with or without a file extension. A `.js` specifier that is the TypeScript source (`from './tokens.js'`) resolves to the `.ts` file.

Today the CLI uses the reference token library. A configurable library is planned; see
[docs/decisions/0021-the-aui-cli-is-its-own-package.md](../../docs/decisions/0021-the-aui-cli-is-its-own-package.md).

## Generating from the documentation

Each documentation module (`button.documentation.ts`, exporting `buttonDocumentation`) gets its generated files beside it.
A contract that `include`s another extends the interface generated from it. A generated file that no documentation generates any more is removed, if it says it is generated.

Requirements: Node 22 or later. The CLI loads the documentation modules with [tsx](https://tsx.is), which it depends on and registers itself, so they are TypeScript, and import one another without an extension
(`from '../base/base.documentation'`) as a bundler resolves them. Don't pass `--import tsx`.

### Set up a package

```json
{
  "devDependencies": { "@adaptive-web/adaptive-ui-cli": "^1.0.0" },
  "scripts": {
    "generate": "aui generate-contract-typescript src && aui generate-markdown src",
    "check": "aui generate-contract-typescript src --check && aui generate-markdown src --check"
  }
}
```

Commit the generated files, run `check` in CI, and fail the build on a stale file. Each starts with a header that names its source: leave `*.generated.*` out of prettier and ESLint.
`--check` writes and removes nothing. It lists each file as `missing`, `stale` (it differs from what its documentation generates) or `orphaned` (nothing generates it), and exits with 1.

### Your own script

A repository that needs a loader of its own (a `paths` alias in its tsconfig, `vite-node`, `vitest`) runs the same functions from a script it writes. They import the documentation modules with a plain `import()`, so whatever loader runs the script resolves them:

```js
// scripts/generate.mjs, run with `node --import tsx scripts/generate.mjs [--check]`
import { generateContractTypeScript } from '@adaptive-web/adaptive-ui-cli';

const { problems } = await generateContractTypeScript({ srcDir: 'src', check: process.argv.includes('--check') });
for (const { kind, file } of problems) console.error(`${kind}: ${file}`);
process.exitCode = problems.length > 0 ? 1 : 0;
```

Under `aui` tsx is registered already, and under your own loader registering it again does nothing harmful but is unnecessary.
`generateTypeScriptContractSource` and `generateMarkdownSource` in `@adaptive-web/adaptive-ui` are the same generators without the files: they take a documentation object and return the source.

### Troubleshooting

`ERR_MODULE_NOT_FOUND ... imported from <name>.documentation.ts` means a documentation module with an extensionless relative import was loaded by plain Node. Run `aui`, or your script under a loader that resolves it.
