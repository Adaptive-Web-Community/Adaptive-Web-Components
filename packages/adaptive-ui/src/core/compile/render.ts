import { formatRules } from "../styles/css/rules.js";
import { renderStyleRules } from "../styles/css/style-rules.js";
import type { TokenOnFill } from "../styles/on-fill.js";
import type { CompileContext } from "./context.js";
import type { CompileStyleSheet } from "./stylesheet.js";

/**
 * A compile stylesheet rendered: its CSS, and the values on a fill that it refers to, for the CSS of the tokens of each scope.
 *
 * @public
 */
export interface CompiledStyleSheet {
    /**
     * The CSS of the rules.
     */
    readonly css: string;

    /**
     * Each token on a fill that a rule refers to, once.
     */
    readonly onFills: TokenOnFill[];
}

/**
 * Renders a compile stylesheet to a CSS string, without formatting or minification, with the values on a fill that it refers to.
 *
 * @public
 */
export function compileStyleRules(sheet: CompileStyleSheet, context: CompileContext): CompiledStyleSheet {
    const { rules, onFills } = renderStyleRules(sheet.rules, {
        tokens: context.tokens,
        treatments: context.treatments,
        structure: sheet.structure,
        selectors: sheet.selectors,
        anatomyTreatments: context.anatomyTreatments,
    });
    return { css: formatRules(rules), onFills };
}

/**
 * Renders a compile stylesheet to a CSS string, without formatting or minification.
 *
 * @public
 */
export function compileStyleRulesToCss(sheet: CompileStyleSheet, context: CompileContext): string {
    return compileStyleRules(sheet, context).css;
}
