import { type CssSelectorsFor, Focus, type StructurePartId } from "@adaptive-web/adaptive-ui";
import { textInputConditionSelectors, textInputInteractivity } from "../../base/text-input/text-input.selectors.js";
import { numberFieldDocumentation } from "./number-field.documentation.js";

/**
 * Web platform selectors and style hooks for {@link numberFieldDocumentation}.
 *
 * @remarks
 * {@link NumberFieldParts} documents semantic part ids for templates; this module maps those ids to selectors for styling.
 *
 * @public
 */
export const numberFieldSelectors = {
    conditionSelectors: {
        ...textInputConditionSelectors,
        hideStep: "[hide-step]",
    },
    partSelectors: {
        label: ".label",
        root: ".root",
        control: ".control",
        controls: ".controls",
        stepUp: ".step-up",
        stepDown: ".step-down",
    },
    interactivity: textInputInteractivity,
    focus: Focus.partWithin<Record<StructurePartId<typeof numberFieldDocumentation.structure>, string>>("root", "control"),
    cursor: {
        part: "control",
        cursorType: "text",
    },
} satisfies CssSelectorsFor<typeof numberFieldDocumentation>;
