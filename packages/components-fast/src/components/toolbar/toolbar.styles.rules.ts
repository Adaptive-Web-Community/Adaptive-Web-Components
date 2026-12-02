import { toolbarDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof toolbarDocumentation> = [
    {
        properties: {
            foregroundFill: tokens.color.neutral.stroke.strong,
            gap: tokens.density.control.horizontal.gap,
        },
    },
    {
        target : {
            part: "positioningRegion",
        },
        properties: {
            gap: tokens.density.control.horizontal.gap,
        },
    },
];
