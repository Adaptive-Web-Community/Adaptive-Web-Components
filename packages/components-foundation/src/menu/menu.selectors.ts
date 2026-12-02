import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { menuDocumentation } from "./menu.documentation.js";

/**
 * Web platform selectors and style hooks for {@link menuDocumentation}.
 *
 * @public
 */
export const menuSelectors = {
    conditionSelectors: {
        submenu: '[slot="submenu"]',
    },
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof menuDocumentation>;
