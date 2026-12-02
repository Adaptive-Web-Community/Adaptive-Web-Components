import { type CssSelectorsFor, Focus, type StructurePartId } from "@adaptive-web/adaptive-ui";
import { textInputConditionSelectors, textInputInteractivity } from "../../base/text-input/text-input.selectors.js";
import { searchDocumentation } from "./search.documentation.js";

/**
 * Web platform selectors and style hooks for {@link searchDocumentation}.
 *
 * @remarks
 * {@link SearchParts} documents semantic part ids for templates; this module maps those ids to selectors for styling.
 *
 * @public
 */
export const searchSelectors = {
    conditionSelectors: textInputConditionSelectors,
    partSelectors: {
        label: ".label",
        root: ".root",
        inputWrapper: ".input-wrapper",
        control: ".control",
        clearButton: ".clear-button",
    },
    interactivity: textInputInteractivity,
    focus: Focus.partWithin<Record<StructurePartId<typeof searchDocumentation.structure>, string>>("root", "control"),
    cursor: {
        part: "control",
        cursorType: "text",
    },
} satisfies CssSelectorsFor<typeof searchDocumentation>;
