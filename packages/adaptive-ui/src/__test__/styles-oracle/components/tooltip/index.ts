import { refs } from "design-token-library";
import { ContractPropertyKind, defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const tokens = refs<ReferenceLibraryTokens>();
const { color } = tokens;

// Adapted from the Adaptive Web Components `tooltip`.

const tooltipDocumentation = defineDocumentation({
    id: "tooltip",
    structure: {
        parts: {},
    },
    contract: {
        properties: [
            { id: "show", kind: ContractPropertyKind.boolean },
            { id: "visible", kind: ContractPropertyKind.boolean },
        ],
        slots: [],
    },
});

export const tooltipStructure = tooltipDocumentation.structure;

export const TooltipSelectors = {
    interactivity: Interactivity.never,
    conditionSelectors: {
        show: "[show='true']",
        visible: "[visible]",
    },
    partSelectors: {},
} satisfies CssSelectorsFor<typeof tooltipDocumentation>;

export const tooltipStyleRules: StyleRulesFor<typeof tooltipDocumentation> = [
    {
        treatments: [
            tokens.shape.treatments.control,
            tokens.density.control.treatment,
            tokens.treatments.textPlain,
            tokens.elevation.tooltip.treatment,
        ],
        properties: {
            backgroundFill: { rest: color.neutral.fill.subtle },
        },
    },
];
