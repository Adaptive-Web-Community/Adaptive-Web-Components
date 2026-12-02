import { avatarDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof avatarDocumentation> = [
    {
        treatments: [tokens.typography.ramp.default.treatments.base],
    },
    {
        target : {
            part: "backplate",
        },
        treatments: [tokens.color.accent.treatments.fillReadableControl],
    },
];
