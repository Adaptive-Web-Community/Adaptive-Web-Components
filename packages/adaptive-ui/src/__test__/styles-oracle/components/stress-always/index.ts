import { refs } from "design-token-library";
import { defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const { color } = refs<ReferenceLibraryTokens>();

// Stress test for a component that is always interactive and can never be disabled, with the focus within.

const stressAlwaysDocumentation = defineDocumentation({
    id: "stressAlways",
    structure: {
        interactive: true,
        parts: {
            root: {},
            control: {},
        },
    },
    contract: { properties: [], slots: [] },
});

export const stressAlwaysStructure = stressAlwaysDocumentation.structure;

export const StressAlwaysSelectors = {
    selfSelector: ".stress-always",
    interactivity: Interactivity.always,
    conditionSelectors: {},
    partSelectors: {
        root: "root",
        control: "control",
    },
    focus: Focus.partWithin("root", "control"),
    cursor: {
        cursorType: "text",
    },
} satisfies CssSelectorsFor<typeof stressAlwaysDocumentation>;

export const stressAlwaysStyleRules: StyleRulesFor<typeof stressAlwaysDocumentation> = [
    {
        target: {
            part: "root",
        },
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
];
