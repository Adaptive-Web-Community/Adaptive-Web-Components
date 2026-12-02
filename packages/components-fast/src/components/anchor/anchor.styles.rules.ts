import { anchorDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof anchorDocumentation> = [
    {
        target : {
            part: "control",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.typography.ramp.default.treatments.base,
            tokens.color.accent.treatments.foregroundReadableControl,
        ],
        properties: {
            gap: tokens.density.control.horizontal.gap,
        },
    },
    {
        target : {
            interactive: false,
            part: "control",
        },
        treatments: [tokens.color.neutral.treatments.foregroundStrongElement],
    },
];
