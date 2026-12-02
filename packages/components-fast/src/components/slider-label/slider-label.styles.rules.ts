import { sliderLabelDocumentation } from "@adaptive-web/components-foundation";
import { type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { tokens, tokenVar } from "../../styles/tokens.js";

/**
 * Visual styles composed by style rules.
 * 
 * @public
 */
export const styleRules: StyleRulesFor<typeof sliderLabelDocumentation> = [
    {
        treatments: [tokens.typography.ramp.default.treatments.minus1],
    },
    {
        target : {
            part: "mark",
        },
        properties: {
            backgroundFill: { rest: tokens.color.neutral.stroke.subtle },
            height: `calc(${tokenVar(tokens.global.designUnit)} * 2)`,
            width: `calc(${tokenVar(tokens.global.designUnit)} / 2)`,
        },
    },
];
