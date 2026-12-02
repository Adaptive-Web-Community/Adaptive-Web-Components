import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { listItemDocumentation } from "./list-item.documentation.js";

/**
 * Web platform selectors and style hooks for {@link listItemDocumentation}.
 *
 * @public
 */
export const listItemSelectors = {
    conditionSelectors: {},
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof listItemDocumentation>;
