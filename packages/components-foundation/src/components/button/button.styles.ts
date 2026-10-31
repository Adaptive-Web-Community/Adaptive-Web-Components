import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { visuallyHidden } from "../../styles/styles.js";
import { tokens } from "../../styles/tokens.js";
import { buttonDocumentation } from "./button.documentation.js";

/**
 * The layout of a button's template, as CSS.
 *
 * @public
 */
export const buttonTemplateStyles = /* css */`
    :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        white-space: nowrap;
    }

    ::slotted([slot="start"]),
    ::slotted([slot="end"]) {
        display: flex;
    }

    :host(:not(:disabled)) {
        cursor: pointer;
    }

    :host([hide-label]) .content {
        ${visuallyHidden}
    }
`;

/**
 * The visual styles of a button, as CSS, beside its style rules.
 *
 * @public
 */
export const buttonAestheticStyles = /* css */``;

/**
 * The visual styles of a button, as style rules.
 *
 * @public
 */
export const buttonStyleRules: StyleRulesFor<typeof buttonDocumentation> = [
    {
        treatments: [tokens.treatments.actionControl],
    },
];