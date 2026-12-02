import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { contentLabelledConditionSelectors } from "../../base/content-labelled/content-labelled.selectors.js";
import { anchorDocumentation } from "./anchor.documentation.js";

/**
 * Web platform selectors and style hooks for {@link anchorDocumentation}.
 *
 * @public
 */
export const anchorSelectors = {
    conditionSelectors: {
        ...contentLabelledConditionSelectors,
    },
    partSelectors: {
        control: ".control",
        content: ".content",
    },
    interactivity: Interactivity.hrefAttribute,
    focus: Focus.partFocused("control"),
} satisfies CssSelectorsFor<typeof anchorDocumentation>;
