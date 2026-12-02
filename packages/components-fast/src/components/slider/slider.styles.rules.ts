import { sliderDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof sliderDocumentation> = [
    {
        properties: {
            gap: tokens.density.control.vertical.gap,
        },
    },
    {
        target : {
            part: "label",
        },
        treatments: [tokens.treatments.textLabel],
    },
    {
        treatments: [tokens.shape.treatments.control],
    },
    {
        target : {
            part: "track",
        },
        treatments: [tokens.shape.treatments.control],
        properties: {
            backgroundFill: { rest: tokens.color.neutral.stroke.discernible },
        },
    },
    {
        target : {
            part: "trackStart",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.color.highlight.treatments.fillReadableControl,
        ],
    },
    {
        target : {
            part: "thumb",
        },
        treatments: [
            tokens.shape.treatments.round,
            tokens.color.highlight.treatments.fillReadableControl,
        ],
    },
];
