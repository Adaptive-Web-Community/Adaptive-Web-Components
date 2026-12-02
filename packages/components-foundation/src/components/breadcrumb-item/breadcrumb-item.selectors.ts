import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { anchorSelectors } from "../anchor/anchor.selectors.js";
import { breadcrumbItemDocumentation } from "./breadcrumb-item.documentation.js";

/**
 * Web platform selectors and style hooks for {@link breadcrumbItemDocumentation}.
 *
 * @public
 */
export const breadcrumbItemSelectors = {
    conditionSelectors: {
        ...anchorSelectors.conditionSelectors,
        current: "[aria-current='page']",
    },
    partSelectors: {
        ...anchorSelectors.partSelectors,
        separator: ".separator",
    },
    interactivity: Interactivity.hrefAttribute,
    focus: Focus.partFocused("control"),
} satisfies CssSelectorsFor<typeof breadcrumbItemDocumentation>;
