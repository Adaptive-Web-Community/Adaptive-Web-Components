import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { avatarDocumentation } from "./avatar.documentation.js";

/**
 * Web platform selectors and style hooks for {@link avatarDocumentation}.
 *
 * @public
 */
export const avatarSelectors = {
    conditionSelectors: {},
    partSelectors: {
        backplate: ".backplate",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof avatarDocumentation>;
