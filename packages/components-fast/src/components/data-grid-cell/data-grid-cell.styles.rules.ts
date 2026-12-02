import { dataGridCellDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof dataGridCellDocumentation> = [
    {
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.control.treatment,
            tokens.treatments.textPlain,
        ],
    },
    {
        target : {
            conditions: { cellType: "columnHeader" },
        },
        treatments: [tokens.treatments.textLabel],
    },
    {
        target : {
            conditions: { cellType: "rowHeader" },
        },
        treatments: [tokens.treatments.textLabel],
    },
];
