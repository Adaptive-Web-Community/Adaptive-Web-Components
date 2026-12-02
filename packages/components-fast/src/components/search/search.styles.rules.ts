import { searchDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof searchDocumentation> = [
    {
        treatments: [tokens.typography.ramp.default.treatments.base],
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
        target : {
            part: "root",
        },
        treatments: [tokens.treatments.inputControl],
    },
    {
        target : {
            part: "clearButton",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.color.neutral.treatments.fillStealthControl,
        ],
    },
];
