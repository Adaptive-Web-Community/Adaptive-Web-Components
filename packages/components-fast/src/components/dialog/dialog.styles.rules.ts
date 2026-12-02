import { dialogDocumentation } from "@adaptive-web/components-foundation";
import { rgbColor, type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof dialogDocumentation> = [
    {
        target : {
            part: "control",
        },
        treatments: [
            tokens.shape.treatments.layer,
            tokens.elevation.dialog.treatment,
        ],
        properties: {
            backgroundFill: tokens.color.layer.fill.ramp.plus1
        },
    },
    {
        target : {
            part: "backdrop",
        },
        properties: {
            backgroundFill: rgbColor(0, 0, 0, 0.3),
        },
    },
];
