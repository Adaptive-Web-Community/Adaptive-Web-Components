import { refs } from "design-token-library";
import { ContractPropertyKind, defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const tokens = refs<ReferenceLibraryTokens>();

// Adapted from the Adaptive Web Components `button`.

const buttonDocumentation = defineDocumentation({
    id: "button",
    structure: {
        interactive: true,
        parts: {
            control: {},
            content: {},
        },
    },
    contract: {
        properties: [{ id: "iconOnly", kind: ContractPropertyKind.boolean }],
        slots: [],
    },
});

export const buttonStructure = buttonDocumentation.structure;

export const ButtonSelectors = {
    interactivity: Interactivity.disabledAttribute,
    conditionSelectors: {
        iconOnly: ".icon-only",
    },
    partSelectors: {
        control: "control",
        content: "content",
    },
    focus: Focus.partFocused("control"),
} satisfies CssSelectorsFor<typeof buttonDocumentation>;

export const buttonStyleRules: StyleRulesFor<typeof buttonDocumentation> = [
    {
        target: {
            part: "control",
        },
        treatments: [tokens.treatments.actionControl],
    },
];
