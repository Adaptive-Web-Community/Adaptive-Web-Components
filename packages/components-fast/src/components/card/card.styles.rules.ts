import { cardDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof cardDocumentation> = [
    {
        treatments: [
            tokens.shape.treatments.layer,
            tokens.treatments.textPlain,
            tokens.elevation.card.treatment,
        ],
        properties: {
            backgroundFill: { rest: tokens.color.layer.fill.interactive },
        },
    },
];
