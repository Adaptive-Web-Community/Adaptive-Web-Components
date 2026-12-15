import { dataGridRowDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof dataGridRowDocumentation> = [
    {
        properties: {
            // The division between this row and the next, so it has no disabled appearance. See docs/decisions/0031-a-part-presents-as-interactive-when-it-says-so.md.
            borderFillBottom: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleBottom: "solid",
            borderThicknessBottom: tokens.shape.strokeThickness.default,
        }
    },
];
