import { listDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof listDocumentation> = [
    {
        target : {
            conditions: { orientation: "horizontal" },
        },
        properties: {
            gap: tokens.density.control.horizontal.gap,
        },
    },
    {
        target : {
            conditions: { orientation: "vertical" },
        },
        properties: {
            gap: tokens.density.control.vertical.gap,
        },
    },
];
