import { pickerDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof pickerDocumentation> = [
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
            part: "root",
        },
        treatments: [tokens.treatments.inputControl],
    },
    {
        target : {
            part: "popup",
        },
        treatments: [tokens.treatments.flyout],
    },
    {
        target : {
            part: "listbox",
        },
        treatments: [tokens.density.controlList.treatment],
    },
    {
        target : {
            part: "status",
        },
        treatments: [tokens.density.controlList.treatment],
    },
];
