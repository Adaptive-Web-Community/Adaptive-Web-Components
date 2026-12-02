import { type CssSelectorsFor, Focus } from "@adaptive-web/adaptive-ui";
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
    interactivity: {
        interactive: ":not(:disabled, :state(disabled))",
        disabled: ":is(:disabled, :state(disabled))",
        active: ":is(:active, :state(active))",
    },
    focus: Focus.contextFocused(),
    cursor: false,
} satisfies CssSelectorsFor<typeof checkboxDocumentation>;
