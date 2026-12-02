import { progressDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof progressDocumentation> = [
    {
        properties: {
            backgroundFill: { rest: tokens.color.neutral.fill.subtle },
            cornerRadius: tokens.global.designUnit,
        },
    },
    {
        target : {
            part: "indicator",
        },
        properties: {
            backgroundFill: { rest: tokens.color.accent.fill.readable },
            cornerRadius: tokens.global.designUnit,
        },
    },
];
