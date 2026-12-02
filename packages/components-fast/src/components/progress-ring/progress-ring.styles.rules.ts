import { progressRingDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof progressRingDocumentation> = [
    {
        properties: {
            foregroundFill: { rest: tokens.color.neutral.fill.subtle }
        },
    },
    {
        target : {
            part: "indicator",
        },
        properties: {
            foregroundFill: { rest: tokens.color.accent.fill.readable }
        },
    },
];
