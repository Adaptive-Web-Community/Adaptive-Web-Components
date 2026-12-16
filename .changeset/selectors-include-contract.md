---
"@adaptive-web/adaptive-ui": minor
---

`CssConditionSelectorsFor` requires only the conditions a contract adds, not those of the contracts it includes. `resolveCssSelectors` adds the conditions of the included documentation, found by the id the contract's `include` names, so a condition is defined once, with the included documentation, and a component that defines it again is an error. Only conditions are inherited, not parts.
