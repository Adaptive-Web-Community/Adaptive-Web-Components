# 0026. Legacy anatomy is read into structure, and the compiler has one path

- Status: Accepted
- Date: 2026-12-02
- Package: adaptive-ui
- Supersedes: the line of [0025](0025-style-rules-address-parts.md) that kept the structure-to-anatomy adapters

## Context

Decision 0025 made the compiler take a structure, style rules, and `CssSelectors`. The adapters that built `ComponentAnatomy` from those (`structureToComponentAnatomy`, `documentationToComponentAnatomy`, `styleProfileToComponentAnatomy`) were left so a caller that still wanted the old shape could get it. Nothing in the compiler, the CLI, the components, or the designer calls them. The renderer does not take `ComponentAnatomy`.

What still arrives as anatomy is a legacy file: a JSON anatomy, including one the designer writes. That file has to enter the same compiler. A second renderer for it would keep the old shape alive in the pipeline.

## Decision

- The compiler has one input: a structure of part ids, style rules that name those ids, and `CssSelectors` when the output is CSS.
- `jsonToStyleSheet` reads a JSON anatomy into that input. It does not render. `compileStyleRulesToCss` renders it, as it renders a stylesheet written that way.
- The structure-to-anatomy adapters are removed. They were added in this beta and have no caller. `ComponentAnatomy` stays as the deprecated name of the old shape. Nothing builds it.

## Consequences

- A legacy anatomy is brought forward by being read once, at the edge. The rules, the structure, and the selector map after that are the same values a TypeScript module exports.
- There is no path from structure back to anatomy. A tool that still emits JSON anatomy is a producer of the legacy file, not a second compile path.

## Alternatives

- Keep the adapters as deprecated until 1.0. Nothing calls them, and they describe a direction the compiler no longer has.
- Render JSON anatomy on its own, beside the structure compiler. That is the double path this removes.
