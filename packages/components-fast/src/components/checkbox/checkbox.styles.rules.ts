import { checkboxDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof checkboxDocumentation> = [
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
            part: "control",
        },
        treatments: [tokens.treatments.selectableControlUnselected],
    },
    {
        target : {
            conditions: { checked: true },
            part: "control",
        },
        treatments: [tokens.treatments.selectableControlSelected],
    },
];
