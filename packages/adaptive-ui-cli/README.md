# @adaptive-web/adaptive-ui-cli

Command-line tools to compile Adaptive UI style rules to CSS.

## Install

```bash
npm install --save-dev @adaptive-web/adaptive-ui-cli
```

The CLI depends on `@adaptive-web/adaptive-ui` for the compile API and on its `reference` entry for the reference design system.

## Commands

- **`aui compile-style <inFile> <outFile>`** — Compile a single module that exports style rules, and a structure and CSS selectors (or those two from `--components`).
- **`aui compile-styles <glob>`** — Compile every matching module, or a JSON anatomy (deprecated).
- **`aui compile-json-anatomy <anatomyPath>`** — Compile a JSON anatomy and write CSS to stdout. Deprecated.

Use `--selectors`, `--structure`, and `--styles` to match export names (wildcards supported). `--components <module>` loads `<name>Documentation` and `<name>Selectors` from that module instead, named from a `*.styles.rules` file (`button.styles.rules` uses `buttonDocumentation` and `buttonSelectors`). With `--on-fills <file>`, the CLI writes the values on a fill of
the compiled styles as JSON for token CSS.

Today the CLI uses the reference token library. A configurable library is planned; see
[docs/decisions/0021-the-aui-cli-is-its-own-package.md](../../docs/decisions/0021-the-aui-cli-is-its-own-package.md).
