import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { cardDocumentation } from "./card.documentation.js";

/**
 * Web platform selectors and style hooks for {@link cardDocumentation}.
 *
 * @public
 */
export const cardSelectors = {
    conditionSelectors: {},
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof cardDocumentation>;
