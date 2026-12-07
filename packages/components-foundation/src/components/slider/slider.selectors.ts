import { type CssSelectorsFor, Focus, Interactivity } from "@adaptive-web/adaptive-ui";
import { labelledConditionSelectors } from "../../base/labelled/labelled.selectors.js";
import { sliderDocumentation } from "./slider.documentation.js";

/**
 * Web platform selectors and style hooks for {@link sliderDocumentation}.
 *
 * @public
 */
export const sliderSelectors = {
    conditionSelectors: {
        ...labelledConditionSelectors,
        orientation: {
            horizontal: "[orientation='horizontal'], :not([orientation])",
            vertical: "[orientation='vertical']",
        },
        readOnly: "[readonly]",
        disabled: ":disabled",
    },
    partSelectors: {
        label: ".label",
        positioningRegion: ".positioning-region",
        track: ".track",
        trackStart: ".track-start",
        thumbContainer: ".thumb-container",
        thumb: ".thumb",
    },
    interactivity: Interactivity.control,
    focus: Focus.contextFocused(),
} satisfies CssSelectorsFor<typeof sliderDocumentation>;
