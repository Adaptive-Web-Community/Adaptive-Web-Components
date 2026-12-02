import { badgeDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof badgeDocumentation> = [
    {
        treatments: [
            tokens.typography.ramp.default.treatments.minus1,
            tokens.shape.treatments.control,
            tokens.color.neutral.treatments.fillReadableControl,
        ],
    },
];
