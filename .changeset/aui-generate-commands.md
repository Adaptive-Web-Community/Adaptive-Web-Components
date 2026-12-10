---
"@adaptive-web/adaptive-ui-cli": major
---

`aui generate-contract-typescript <srcDir>` and `aui generate-markdown <srcDir>` write the files generated from the documentation modules, remove those whose documentation is gone, and with `--check` write nothing and fail when one is out of date. The documentation modules are loaded with tsx, which the CLI depends on, so they can import one another without an extension. `generateContractTypeScript` and `generateMarkdown` are the package's exports, for a script of your own.
