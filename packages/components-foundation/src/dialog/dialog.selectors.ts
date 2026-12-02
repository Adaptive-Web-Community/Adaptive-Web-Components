import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { dialogDocumentation } from "./dialog.documentation.js";

/**
 * Web platform selectors and style hooks for {@link dialogDocumentation}.
 *
 * @public
 */
export const dialogSelectors = {
    conditionSelectors: {
        modal: ":state(modal)",
        open: ":state(open)",
        closedBy: {
            any: '[closedby="any"]',
            closeRequest: ':is(:not([closedby]), [closedby="closerequest"])',
            none: '[closedby="none"]',
        },
    },
    partSelectors: {
        control: ".control",
        backdrop: ".control::backdrop",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof dialogDocumentation>;
