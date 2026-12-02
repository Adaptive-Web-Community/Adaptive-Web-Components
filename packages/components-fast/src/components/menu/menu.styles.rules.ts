import { menuDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof menuDocumentation> = [
    {
        treatments: [
            tokens.density.controlList.treatment,
            tokens.treatments.flyout,
        ],
    },
];
