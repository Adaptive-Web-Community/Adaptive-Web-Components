import { switchDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof switchDocumentation> = [
    {
        properties: {
            gap: tokens.density.control.horizontal.gap,
        },
    },
    {
        target : {
            part: "label",
        },
        treatments: [tokens.treatments.textPlain],
    },
    {
        target : {
            part: "switch",
        },
        treatments: [
            tokens.treatments.selectableControlUnselected,
            tokens.shape.treatments.round,
        ],
    },
    {
        target : {
            conditions: { checked: true },
            part: "switch",
        },
        treatments: [
            tokens.treatments.selectableControlSelected,
            tokens.shape.treatments.round,
        ],
    },
    {
        target : {
            part: "thumb",
        },
        treatments: [tokens.shape.treatments.round],
    },
];
