import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { progressRingDocumentation } from "./progress-ring.documentation.js";

/**
 * Web platform selectors and style hooks for {@link progressRingDocumentation}.
 *
 * @public
 */
export const progressRingSelectors = {
    conditionSelectors: {},
    partSelectors: {
        determinate: ".determinate",
        indeterminate: ".indeterminate",
        indicator: ".indicator",
        background: ".background",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof progressRingDocumentation>;
