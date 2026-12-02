import { type CssSelectorsFor, Focus } from "@adaptive-web/adaptive-ui";
import { checkableConditionSelectors } from "../../base/checkable/checkable.selectors.js";
import { switchDocumentation } from "./switch.documentation.js";

/**
 * Web platform selectors and style hooks for {@link switchDocumentation}.
 *
 * @public
 */
export const switchSelectors = {
    conditionSelectors: {
        ...checkableConditionSelectors,
        readOnly: ":state(readonly)",
        required: "[required]",
    },
    partSelectors: {
        label: ".label",
        switch: ".switch",
        thumb: ".thumb",
    },
    interactivity: {
        interactive: ":not(:disabled, :state(disabled))",
        disabled: ":is(:disabled, :state(disabled))",
        active: ":is(:active, :state(active))",
    },
    focus: Focus.contextFocused(),
    cursor: false,
} satisfies CssSelectorsFor<typeof switchDocumentation>;
