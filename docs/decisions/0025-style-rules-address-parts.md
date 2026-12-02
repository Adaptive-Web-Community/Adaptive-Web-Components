# 0025. Style rules address parts, and a selector map is a CSS output

- Status: Accepted. The structure-to-anatomy adapters are superseded by [0026](0026-legacy-anatomy-is-read-into-structure.md)
- Date: 2026-12-01
- Package: adaptive-ui, components-fast
- Supersedes: the line of [0022](0022-component-documentation-layers.md) that kept an adapter until the renderer was layer-aware

## Context

Decision 0022 split semantic structure from how a platform applies it, and left `renderStyleRules` on `ComponentAnatomy` until the renderer could take the layers. The adapter compiled structure and a binding into that anatomy, so every output was still a CSS selector map. A later output such as Dart generates a style for each part and merges it onto that part. It does not match elements with selectors, and it should not be given a binding shaped like one.

## Decision

- A style rule addresses part ids, condition ids, and the five states of `InteractiveState`. It does not carry a selector, a pseudo-element, or a context selector. `false` for a condition is its negation, and the output decides how that is written. `interactive` is whether the component is interactive. The dialog backdrop is a part id.
- `StyleProfile` is structure plus rules. There is no binding field, and no core type that every output implements.
- CSS is the output that maps those ids to selectors. That map is `CssSelectors`, under `core/styles/css`, with the interactivity and focus presets that write selectors. `renderStyleRules` and `CompileStyleSheet` take the structure, the rules, and that map. `PlatformBinding` is the old name.
- Another output walks the same rules by part and merges the properties onto that part. It is not built here.
- `ComponentAnatomy`, the structure-to-anatomy adapters, and an anatomy written as JSON stay for migration. They are not the compile path, and they are not extended.

## Consequences

- A rule can be checked against a structure and a contract (`defineStyleRules`) without a selector map.
- The disabled treatment's "every part" is that same walk. Only CSS writes it as `*`.
- Foundation files are `*.selectors.ts` and export `*Selectors`.
- `DesignSystem.assembleStyles` takes the structure and the CSS selectors. It does not prefix a part id with `.`, because the selector map already holds the selector.
- The Figma plugin no longer generates `ComponentAnatomy`. A later Figma integration starts from `Documentation`. `anatomyOf` in the designer still returns the JSON anatomy for the designer CLI.

## Alternatives

- Keep selector strings on the rule and read them from the binding. That leaves CSS in the shared model, which Dart would have to ignore.
- A shared binding type that every output implements. The value only maps ids to CSS selectors and says how CSS matches interactive, focus, and cursor. Calling it a binding implied a platform adapter the other outputs would share.
