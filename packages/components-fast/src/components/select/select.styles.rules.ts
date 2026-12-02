import { selectDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof selectDocumentation> = [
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
        target : {
            part: "control",
        },
        treatments: [tokens.treatments.inputControl],
    },
    {
        target : {
            part: "listbox",
        },
        treatments: [tokens.density.controlList.treatment],
    },
    {
        target : {
            part: "listbox",
        },
        treatments: [tokens.treatments.flyout],
    },
];
