import { refs } from "design-token-library";
import { defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const { color } = refs<ReferenceLibraryTokens>();

// Stress test for a focus indicator on a child, a focus reset target, and an explicit cursor.

const stressFocusDocumentation = defineDocumentation({
    id: "stressFocus",
    structure: {
        interactive: true,
        parts: {
            indicator: {},
            handle: {},
        },
    },
    contract: { properties: [], slots: [] },
});

export const stressFocusStructure = stressFocusDocumentation.structure;

export const StressFocusSelectors = {
    selfSelector: ".stress-focus",
    interactivity: Interactivity.disabledClass,
    conditionSelectors: {},
    partSelectors: {
        indicator: "indicator",
        handle: ".handle",
    },
    focus: Focus.contextChildFocused("indicator"),
    cursor: {
        part: "handle",
        cursorType: "grab",
    },
} satisfies CssSelectorsFor<typeof stressFocusDocumentation>;

export const stressFocusStyleRules: StyleRulesFor<typeof stressFocusDocumentation> = [
    {
        target: {
            part: "indicator",
            stateOnContext: true,
        },
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
];
