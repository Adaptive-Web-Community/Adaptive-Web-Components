---
"@adaptive-web/adaptive-ui": major
---

The `generate-typescript-contract` and `generate-markdown` scripts and their package exports are removed; `aui generate-contract-typescript` and `aui generate-markdown` (`@adaptive-web/adaptive-ui-cli`) take their place. `generateMarkdownSource` writes the whole Markdown file, and the module basename of a documentation can be `.js`, `.mts` or `.mjs`. See the [migration guide](./MIGRATION.md).
