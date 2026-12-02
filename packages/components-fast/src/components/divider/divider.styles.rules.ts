import { dividerDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof dividerDocumentation> = [
    {
        target : {
            conditions: { orientation: "horizontal" },
        },
        properties: {
            borderFillTop: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleTop: "solid",
            borderThicknessTop: tokens.shape.strokeThickness.default,
        },
    },
    {
        target : {
            conditions: { orientation: "vertical" },
        },
        properties: {
            borderFillLeft: { rest: tokens.color.neutral.stroke.subtle },
            borderStyleLeft: "solid",
            borderThicknessLeft: tokens.shape.strokeThickness.default,
        },
    },
];
