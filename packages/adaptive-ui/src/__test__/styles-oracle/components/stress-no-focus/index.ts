import { refs } from "design-token-library";
import { defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const { color } = refs<ReferenceLibraryTokens>();

// Stress test for an interactive component with no focus definition, which has no focus or cursor styles but does
// get the disabled styles on the context.

const stressNoFocusDocumentation = defineDocumentation({
    id: "stressNoFocus",
    structure: { interactive: true, parts: {} },
    contract: { properties: [], slots: [] },
});

export const stressNoFocusStructure = stressNoFocusDocumentation.structure;

export const StressNoFocusSelectors = {
    interactivity: Interactivity.disabledAttribute,
    conditionSelectors: {},
    partSelectors: {},
} satisfies CssSelectorsFor<typeof stressNoFocusDocumentation>;

export const stressNoFocusStyleRules: StyleRulesFor<typeof stressNoFocusDocumentation> = [
    {
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
];
