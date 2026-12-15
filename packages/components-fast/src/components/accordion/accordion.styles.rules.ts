import { accordionDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof accordionDocumentation> = [
    {
        treatments: [tokens.treatments.textPlain],
        properties : {
            // The rule at the top of the accordion, so it has no disabled appearance. See docs/decisions/0031-a-part-presents-as-interactive-when-it-says-so.md.
            borderFillTop: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleTop: "solid",
            borderThicknessTop: tokens.shape.strokeThickness.default,
        }
    },
];
