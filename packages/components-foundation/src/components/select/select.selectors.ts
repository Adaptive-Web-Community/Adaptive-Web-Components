import { type CssSelectorsFor, Focus } from "@adaptive-web/adaptive-ui";
import { labelledConditionSelectors } from "../../base/labelled/labelled.selectors.js";
import { selectDocumentation } from "./select.documentation.js";

/**
 * Web platform selectors and style hooks for {@link selectDocumentation}.
 *
 * @public
 */
export const selectSelectors = {
    conditionSelectors: {
        ...labelledConditionSelectors,
        open: ":state(open)",
        readOnly: "[readonly]",
        disabled: ":disabled",
        required: "[required]",
    },
    partSelectors: {
        label: ".label",
        control: ".control",
        selectedValue: ".selected-value",
        indicator: ".indicator",
        listbox: ".listbox",
    },
    interactivity: {
        interactive: ":not(:disabled, :state(disabled))",
        disabled: ":is(:disabled, :state(disabled))",
        active: ":is(:active, :state(active))",
    },
    focus: Focus.partFocused("control"),
} satisfies CssSelectorsFor<typeof selectDocumentation>;
