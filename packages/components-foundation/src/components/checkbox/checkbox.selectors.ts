import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { checkableConditionSelectors } from "../../base/checkable/checkable.selectors.js";
import { checkboxDocumentation } from "./checkbox.documentation.js";

/**
 * Web platform selectors and style hooks for {@link checkboxDocumentation}.
 *
 * @public
 */
export const checkboxSelectors = {
    conditionSelectors: {
        ...checkableConditionSelectors,
        indeterminate: ":state(indeterminate)",
        readOnly: ":state(readonly)",
        required: "[required]",
    },
    partSelectors: {
        control: ".control",
        label: ".label",
    },
    interactivity: Interactivity.control,
    focus: Focus.contextFocused(),
    cursor: false,
} satisfies CssSelectorsFor<typeof checkboxDocumentation>;
