import { refs } from "design-token-library";
import { ContractPropertyKind, defineDocumentation } from "../../../../core/documentation/index.js";
import { CssSelectorsFor, StyleRulesFor } from "../../../../core/styles/index.js";
import { ReferenceLibraryTokens } from "../../../../reference/library.js";

const { color } = refs<ReferenceLibraryTokens>();

// Stress test for the selectors generated for contexts, parts, conditions, and custom interactive states.

const stressSelectorsDocumentation = defineDocumentation({
    id: "stressSelectors",
    structure: {
        interactive: true,
        parts: {
            content: {},
            label: {},
            decoration: {},
            exported: {},
            everything: {},
            self: {},
        },
    },
    contract: {
        properties: [
            {
                id: "size",
                kind: ContractPropertyKind.enum,
                enumValues: [{ id: "small" }, { id: "large" }],
            },
            { id: "selected", kind: ContractPropertyKind.boolean },
            { id: "dim", kind: ContractPropertyKind.boolean },
        ],
        slots: [],
    },
});

export const stressSelectorsStructure = stressSelectorsDocumentation.structure;

export const StressSelectorsSelectors = {
    selfSelector: ".stress-selectors",
    conditionSelectors: {
        size: {
            small: ".size-small",
            large: ".size-large",
        },
        selected: "[aria-selected='true']",
        dim: ".dim",
    },
    partSelectors: {
        content: ".content",
        label: ".label",
        decoration: "::before",
        exported: "::part(icon)",
        everything: "*",
        // Resolves to the same element as the context
        self: ".stress-selectors",
    },
    // Custom selectors for every state
    interactivity: {
        interactive: ":not(.locked)",
        disabled: ".locked",
        hover: ".is-hovered",
        active: ".is-active",
        focus: ".is-focused",
    },
    focus: {
        focusTarget: {
            part: "content",
            ignoreInteractivity: true,
        },
    },
} satisfies CssSelectorsFor<typeof stressSelectorsDocumentation>;

export const stressSelectorsStyleRules: StyleRulesFor<typeof stressSelectorsDocumentation> = [
    // Interactive token set on the context
    {
        properties: {
            backgroundFill: color.neutral.fill.subtle,
            foregroundFill: color.neutral.stroke.readable,
        },
    },
    // Enumerated condition values
    {
        target: {
            conditions: { size: "small" },
        },
        properties: { gap: "4px" },
    },
    {
        target: {
            conditions: { size: "large" },
        },
        properties: { gap: "16px" },
    },
    // Boolean condition with a part
    {
        target: {
            conditions: { selected: true },
            part: "content",
        },
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
    // The state applies to the context, not the part
    {
        target: {
            part: "label",
            stateOnContext: true,
        },
        properties: { foregroundFill: color.neutral.stroke.readable },
    },
    // A condition on the part
    {
        target: {
            part: "label",
            partConditions: { dim: true },
        },
        properties: { opacity: 0.6 },
    },
    // Pseudo element and exported part selectors
    {
        target: {
            part: "decoration",
        },
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
    {
        target: {
            part: "exported",
        },
        properties: { foregroundFill: color.neutral.stroke.readable },
    },
    // All descendants
    {
        target: {
            part: "everything",
        },
        properties: { opacity: 0.9 },
    },
    // A part that is the same as the context collapses to the context
    {
        target: {
            part: "self",
        },
        properties: { opacity: 1 },
    },
    // Ignores the interactivity of the component, so there's no interactive condition on the states
    {
        target: {
            part: "content",
            ignoreInteractivity: true,
        },
        properties: { backgroundFill: color.neutral.fill.subtle },
    },
];
