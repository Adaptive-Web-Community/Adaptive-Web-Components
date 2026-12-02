import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { treeViewDocumentation } from "./tree-view.documentation.js";

/**
 * Web platform selectors and style hooks for {@link treeViewDocumentation}.
 *
 * @public
 */
export const treeViewSelectors = {
    conditionSelectors: {},
    partSelectors: {},
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof treeViewDocumentation>;
