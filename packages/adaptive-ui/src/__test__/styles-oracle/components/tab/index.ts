import { refs } from "design-token-library";
import { defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const tokens = refs<ReferenceLibraryTokens>();

// Adapted from the Adaptive Web Components `tab`.

const tabDocumentation = defineDocumentation({
    id: "tab",
    structure: { interactive: true, parts: {} },
    contract: { properties: [], slots: [] },
});

export const tabStructure = tabDocumentation.structure;

export const TabSelectors = {
    interactivity: Interactivity.disabledAttribute,
    conditionSelectors: {},
    partSelectors: {},
    focus: Focus.contextFocused(),
} satisfies CssSelectorsFor<typeof tabDocumentation>;

export const tabStyleRules: StyleRulesFor<typeof tabDocumentation> = [
    {
        treatments: [tokens.treatments.itemControl],
    },
];
