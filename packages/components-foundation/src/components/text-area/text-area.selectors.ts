import { type CssSelectorsFor, Focus, type StructurePartId } from "@adaptive-web/adaptive-ui";
import { textInputConditionSelectors, textInputInteractivity } from "../../base/text-input/text-input.selectors.js";
import { textAreaDocumentation } from "./text-area.documentation.js";

/**
 * Web platform selectors and style hooks for {@link textAreaDocumentation}.
 *
 * @remarks
 * {@link TextAreaParts} documents semantic part ids for templates; this module maps those ids to selectors for styling.
 *
 * @public
 */
export const textAreaSelectors = {
    conditionSelectors: {
        ...textInputConditionSelectors,
        resize: {
            none: ':is(:not([resize]), [resize="none"])',
            both: '[resize="both"]',
            horizontal: '[resize="horizontal"]',
            vertical: '[resize="vertical"]',
        },
    },
    partSelectors: {
        label: ".label",
        control: ".control",
    },
    interactivity: textInputInteractivity,
    focus: Focus.partFocused<Record<StructurePartId<typeof textAreaDocumentation.structure>, string>>("control"),
    cursor: {
        part: "control",
        cursorType: "text",
    },
} satisfies CssSelectorsFor<typeof textAreaDocumentation>;
