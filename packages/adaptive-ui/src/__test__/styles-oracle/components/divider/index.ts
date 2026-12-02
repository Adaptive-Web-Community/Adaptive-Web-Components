import { refs } from "design-token-library";
import { ContractPropertyKind, defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, Interactivity, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const { color, shape } = refs<ReferenceLibraryTokens>();

// Adapted from the Adaptive Web Components `divider`.

const dividerDocumentation = defineDocumentation({
    id: "divider",
    structure: {
        parts: {},
    },
    contract: {
        properties: [
            {
                id: "orientation",
                kind: ContractPropertyKind.enum,
                enumValues: [{ id: "horizontal" }, { id: "vertical" }],
            },
        ],
        slots: [],
    },
});

export const dividerStructure = dividerDocumentation.structure;

export const DividerSelectors = {
    interactivity: Interactivity.never,
    conditionSelectors: {
        orientation: {
            horizontal: "[orientation='horizontal']",
            vertical: "[orientation='vertical']",
        },
    },
    partSelectors: {},
} satisfies CssSelectorsFor<typeof dividerDocumentation>;

export const dividerStyleRules: StyleRulesFor<typeof dividerDocumentation> = [
    {
        target: {
            conditions: { orientation: "horizontal" },
        },
        properties: {
            borderFillTop: { rest: color.neutral.stroke.subtle },
            borderStyleTop: "solid",
            borderThicknessTop: shape.strokeThickness.default,
        },
    },
    {
        target: {
            conditions: { orientation: "vertical" },
        },
        properties: {
            borderFillLeft: { rest: color.neutral.stroke.subtle },
            borderStyleLeft: "solid",
            borderThicknessLeft: shape.strokeThickness.default,
        },
    },
];
