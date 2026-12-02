import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { listDocumentation } from "./list.documentation.js";

/**
 * Web platform selectors and style hooks for {@link listDocumentation}.
 *
 * @public
 */
export const listSelectors = {
    conditionSelectors: {
        orientation: {
            horizontal: "[orientation='horizontal']",
            vertical: "[orientation='vertical'], :not([orientation])",
        },
    },
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof listDocumentation>;
