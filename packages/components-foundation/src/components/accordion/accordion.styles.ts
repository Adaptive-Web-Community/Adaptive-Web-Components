import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";
import { accordionDocumentation } from "./accordion.documentation.js";

/**
 * The layout of an accordion's template, as CSS.
 *
 * @public
 */
export const accordionTemplateStyles = /* css */`
    :host {
        display: flex;
        flex-direction: column;
    }
`;

/**
 * The visual styles of an accordion, as CSS, beside its style rules.
 *
 * @public
 */
export const accordionAestheticStyles = /* css */``;

/**
 * The visual styles of an accordion, as style rules.
 *
 * @public
 */
export const accordionStyleRules: StyleRulesFor<typeof accordionDocumentation> = [
    {
        treatments: [tokens.treatments.textPlain],
        properties: {
            borderFillTop: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleTop: "solid",
            borderThicknessTop: tokens.shape.strokeThickness.default,
        },
    },
];