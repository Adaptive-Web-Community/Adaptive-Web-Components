import { tooltipDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof tooltipDocumentation> = [
    {
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.control.treatment,
            tokens.treatments.textPlain,
            tokens.elevation.tooltip.treatment,
        ],
        properties: {
            backgroundFill: { rest: tokens.color.neutral.fill.subtle },
        },
    },
];
