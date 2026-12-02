import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { tablistDocumentation } from "./tablist.documentation.js";

/**
 * Web platform selectors and style hooks for {@link tablistDocumentation}.
 *
 * @public
 */
export const tablistSelectors = {
    conditionSelectors: {
        orientation: {
            horizontal: "[orientation='horizontal'], :not([orientation])",
            vertical: "[orientation='vertical']",
        },
    },
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof tablistDocumentation>;
