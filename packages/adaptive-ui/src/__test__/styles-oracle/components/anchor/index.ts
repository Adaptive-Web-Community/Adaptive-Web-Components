import { refs } from "design-token-library";
import { ContractPropertyKind, defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Focus, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const tokens = refs<ReferenceLibraryTokens>();
const { density } = tokens;

// Adapted from the Adaptive Web Components `anchor`.

const anchorDocumentation = defineDocumentation({
    id: "anchor",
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

export const anchorStructure = anchorDocumentation.structure;

export const AnchorSelectors = {
    interactivity: Interactivity.hrefAttribute,
    conditionSelectors: {
        iconOnly: ".icon-only",
    },
    partSelectors: {
        control: "control",
        content: "content",
    },
    focus: Focus.partFocused("control"),
} satisfies CssSelectorsFor<typeof anchorDocumentation>;

export const anchorStyleRules: StyleRulesFor<typeof anchorDocumentation> = [
    {
        target: {
            part: "control",
        },
        treatments: [
            tokens.shape.treatments.control,
            tokens.typography.ramp.default.treatments.base,
            tokens.color.accent.treatments.foregroundReadableControl,
        ],
        properties: {
            gap: density.control.horizontal.gap,
        },
    },
    {
        target: {
            interactive: false,
            part: "control",
        },
        treatments: [tokens.color.neutral.treatments.foregroundStrongElement],
    },
];
