import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { checkableConditionSelectors } from "../../base/checkable/checkable.selectors.js";
import { radioDocumentation } from "./radio.documentation.js";

/**
 * Web platform selectors and style hooks for {@link radioDocumentation}.
 *
 * @public
 */
export const radioSelectors = {
    conditionSelectors: {
        ...checkableConditionSelectors,
        groupReadOnly: ":state(readonly)",
        groupDisabled: ":state(disabled)",
    },
    partSelectors: {
        control: ".control",
        label: ".label",
    },
    interactivity: Interactivity.control,
    focus: Focus.contextFocused(),
    cursor: false,
} satisfies CssSelectorsFor<typeof radioDocumentation>;
