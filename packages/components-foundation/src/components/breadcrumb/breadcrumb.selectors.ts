import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { breadcrumbDocumentation } from "./breadcrumb.documentation.js";

/**
 * Web platform selectors and style hooks for {@link breadcrumbDocumentation}.
 *
 * @public
 */
export const breadcrumbSelectors = {
    conditionSelectors: {},
    partSelectors: {
        list: ".list",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof breadcrumbDocumentation>;
