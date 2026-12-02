import { type CssSelectorsFor, Focus, type StructurePartId } from "@adaptive-web/adaptive-ui";
import { textInputConditionSelectors, textInputInteractivity } from "../../base/text-input/text-input.selectors.js";
import { textFieldDocumentation } from "./text-field.documentation.js";

/**
 * Web platform selectors and style hooks for {@link textFieldDocumentation}.
 *
 * @remarks
 * {@link TextFieldParts} documents semantic part ids for templates; this module maps those ids to selectors for styling.
 *
 * @public
 */
export const textFieldSelectors = {
    conditionSelectors: {
        ...textInputConditionSelectors,
        type: {
            text: ':is(:not([type]), [type="text"])',
            email: '[type="email"]',
            password: '[type="password"]',
            tel: '[type="tel"]',
            url: '[type="url"]',
        },
    },
    partSelectors: {
        label: ".label",
        root: ".root",
        control: ".control",
    },
    interactivity: textInputInteractivity,
    focus: Focus.partWithin<Record<StructurePartId<typeof textFieldDocumentation.structure>, string>>("root", "control"),
    cursor: {
        part: "control",
        cursorType: "text",
    },
} satisfies CssSelectorsFor<typeof textFieldDocumentation>;
