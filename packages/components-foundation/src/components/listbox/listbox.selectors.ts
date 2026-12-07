import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { listboxDocumentation } from "./listbox.documentation.js";

/**
 * Web platform selectors and style hooks for {@link listboxDocumentation}.
 *
 * @public
 */
export const listboxSelectors = {
    conditionSelectors: {
        hideLabel: "[hide-label]",
        multiple: "[multiple]",
        readOnly: "[readonly]",
        disabled: ":disabled",
        required: "[required]",
    },
    partSelectors: {
        label: ".label",
        options: ".options",
    },
    interactivity: Interactivity.control,
    focus: Focus.contextChildFocused("options"),
} satisfies CssSelectorsFor<typeof listboxDocumentation>;
