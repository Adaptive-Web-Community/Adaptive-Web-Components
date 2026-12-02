import { accordionItemDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof accordionItemDocumentation> = [
    {
        treatments: [tokens.treatments.textPlain],
        properties: {
            borderFillBottom: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleBottom: "solid",
            borderThicknessBottom: tokens.shape.strokeThickness.default,
        },
    },
    {
        target : {
            part: "heading",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.control.treatment,
        ],
    },
    {
        target : {
            part: "button",
        },
        treatments: [tokens.color.neutral.treatments.foregroundStrongElement],
    },
    {
        target : {
            part: "icon",
        },
        treatments: [tokens.color.accent.treatments.foregroundReadableControl],
    },
    {
        target : {
            part: "panel",
        },
        treatments: [tokens.density.control.treatment],
    },
];
