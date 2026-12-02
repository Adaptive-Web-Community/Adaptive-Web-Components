import { skeletonDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof skeletonDocumentation> = [
    {
        properties: {
            backgroundFill: { rest: tokens.color.neutral.fill.subtle },
        },
    },
    {
        target : {
            conditions: { shape: "rect" },
        },
        treatments: [tokens.shape.treatments.control],
    },
    
    {
        target : {
            conditions: { shape: "circle" },
        },
        treatments: [tokens.shape.treatments.round],
    },
];
