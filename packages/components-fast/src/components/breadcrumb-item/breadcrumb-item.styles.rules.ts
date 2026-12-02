import { breadcrumbItemDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof breadcrumbItemDocumentation> = [
    {
        treatments: [tokens.treatments.textPlain],
    },
    {
        target : {
            part: "control",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.control.treatment,
        ],
    },
    {
        target : {
            interactive: false,
            part: "control",
        },
        treatments: [tokens.color.neutral.treatments.foregroundStrongElement],
    },
    {
        target : {
            interactive: true,
            part: "control",
            partConditions: { current: true },
        },
        treatments: [tokens.color.neutral.treatments.foregroundStrongElement],
    },
    {
        target : {
            interactive: true,
            part: "control",
        },
        treatments: [tokens.color.accent.treatments.foregroundReadableControl],
    },
];
