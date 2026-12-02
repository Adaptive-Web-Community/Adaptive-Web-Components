import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { badgeDocumentation } from "./badge.documentation.js";

/**
 * Web platform selectors and style hooks for {@link badgeDocumentation}.
 *
 * @public
 */
export const badgeSelectors = {
    conditionSelectors: {},
    partSelectors: {
        content: ".content",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof badgeDocumentation>;
