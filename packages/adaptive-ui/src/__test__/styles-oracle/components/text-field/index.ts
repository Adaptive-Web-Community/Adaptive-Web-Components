import { refs } from "design-token-library";
import { defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const tokens = refs<ReferenceLibraryTokens>();
const { density } = tokens;

// Adapted from the Adaptive Web Components `text-field`.

const textFieldDocumentation = defineDocumentation({
    id: "textField",
    structure: {
        interactive: true,
        parts: {
            label: {},
            root: {},
            control: {},
        },
    },
    contract: {
        properties: [],
        slots: [],
    },
});

export const textFieldStructure = textFieldDocumentation.structure;

export const TextFieldSelectors = {
    interactivity: Interactivity.disabledAttribute,
    conditionSelectors: {},
    partSelectors: {
        label: "label",
        root: "root",
        control: "control",
    },
    focus: Focus.partWithin("root", "control"),
} satisfies CssSelectorsFor<typeof textFieldDocumentation>;

export const textFieldStyleRules: StyleRulesFor<typeof textFieldDocumentation> = [
    {
        treatments: [tokens.typography.ramp.default.treatments.base],
        properties: {
            gap: density.control.vertical.gap,
        },
    },
    {
        target: {
            part: "label",
        },
        treatments: [tokens.treatments.textLabel],
    },
    {
        target: {
            part: "root",
        },
        treatments: [tokens.treatments.inputAutofillControl],
    },
    {
        target: {
            part: "control",
        },
        treatments: [tokens.density.control.treatment.autofillInner],
    },
];
