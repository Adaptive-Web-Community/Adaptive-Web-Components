import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { accordionDocumentation } from "./accordion.documentation.js";

/**
 * Web platform selectors and style hooks for {@link accordionDocumentation}.
 *
 * @public
 */
export const accordionSelectors = {
    conditionSelectors: {
        expandMode: {
            single: '[expand-mode="single"]',
            multi: ':is(:not([expand-mode]), [expand-mode="multi"])',
        },
    },
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof accordionDocumentation>;
