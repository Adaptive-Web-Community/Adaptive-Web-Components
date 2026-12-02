import { listboxDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof listboxDocumentation> = [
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
            part: "options",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.controlList.treatment,
            tokens.color.neutral.treatments.outlineDiscernibleControl,
        ],
    },
];
