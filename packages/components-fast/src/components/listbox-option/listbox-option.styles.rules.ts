import { listboxOptionDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof listboxOptionDocumentation> = [
    {
        treatments: [tokens.treatments.itemControl],
    },
    {
        target : {
            conditions: { selected: true },
        },
        treatments: [tokens.treatments.selectableControlSelected],
    },
];
