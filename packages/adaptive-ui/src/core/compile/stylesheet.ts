import type { Structure } from "../documentation/structure.js";
import type { CssSelectors } from "../styles/css/selectors.js";
import type { StyleRules } from "../styles/rule.js";

/**
 * The style rules of a component, its structure, and the CSS selectors, ready to render to CSS.
 *
 * @public
 */
export interface CompileStyleSheet {
    readonly rules: StyleRules;
    readonly structure: Structure;
    readonly selectors: CssSelectors;
}
