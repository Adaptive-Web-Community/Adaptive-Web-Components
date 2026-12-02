import { calendarDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof calendarDocumentation> = [
    {
        treatments: [tokens.treatments.textPlain],
    },
    {
        target : {
            part: "label",
        },
        treatments: [tokens.treatments.textLabel],
    },
    {
        target : {
            part: "day",
        },
        treatments: [tokens.shape.treatments.control],
    },
];
