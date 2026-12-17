import { expect } from "chai";
import { ContractPropertyKind, defineDocumentation } from "../../documentation/index.js";
import { type CssSelectorsFor, resolveCssSelectors } from "./selectors.js";

const labelled = defineDocumentation({
    id: "labelled",
    contract: {
        properties: [{ id: "hideLabel", kind: ContractPropertyKind.boolean, description: "Whether the label is hidden." }],
        slots: [],
    },
});

const button = defineDocumentation({
    id: "button",
    structure: { parts: { content: { description: "The label." } } },
    contract: {
        include: [labelled],
        properties: [
            { id: "stretch", kind: ContractPropertyKind.boolean, description: "Fills the width." },
            { id: "hideLabel", kind: ContractPropertyKind.boolean, description: "Hides the label of the button." },
        ],
        slots: [],
    },
});

describe("CssSelectorsFor", () => {
    it("should require the conditions that a contract adds, and not those it includes", () => {
        const selectors = {
            selfSelector: ".button",
            conditionSelectors: { stretch: ".stretch" },
            partSelectors: { content: ".content" },
        } satisfies CssSelectorsFor<typeof button>;

        expect(selectors.conditionSelectors.stretch).to.equal(".stretch");
    });

    it("should not accept a condition that the contract includes", () => {
        const selectors = {
            selfSelector: ".button",
            conditionSelectors: {
                stretch: ".stretch",
                // @ts-expect-error `hideLabel` is defined by `labelled`.
                hideLabel: ".hide-label",
            },
            partSelectors: { content: ".content" },
        } satisfies CssSelectorsFor<typeof button>;

        expect(selectors).to.not.equal(undefined);
    });

    it("should require a selector for each part, and not for a slot or a part that is a component", () => {
        const composed = defineDocumentation({
            id: "composed",
            structure: {
                parts: {
                    content: { description: "The label." },
                    root: { parts: { action: { component: { id: "button" }, description: "The action." } } },
                    label: { slot: true, parts: { fallback: { description: "Shown when the slot is empty." } } },
                },
            },
            contract: {
                properties: [],
                slots: [{ id: "label", description: "The label." }],
            },
        });
        const selectors = {
            conditionSelectors: {},
            partSelectors: { content: ".content", root: ".root", fallback: ".fallback" },
        } satisfies CssSelectorsFor<typeof composed>;
        const componentPart = {
            conditionSelectors: {},
            partSelectors: {
                content: ".content",
                root: ".root",
                fallback: ".fallback",
                // @ts-expect-error a part that is a component has its own selectors
                action: ".action",
            },
        } satisfies CssSelectorsFor<typeof composed>;
        const slot = {
            conditionSelectors: {},
            partSelectors: {
                content: ".content",
                root: ".root",
                fallback: ".fallback",
                // @ts-expect-error a slot is not a part
                label: ".label",
            },
        } satisfies CssSelectorsFor<typeof composed>;

        expect(selectors.partSelectors).to.deep.equal({ content: ".content", root: ".root", fallback: ".fallback" });
        expect(componentPart.partSelectors.root).to.equal(".root");
        expect(slot.partSelectors.fallback).to.equal(".fallback");
    });
});

describe("resolveCssSelectors", () => {
    const labelledSelectors = { conditionSelectors: { hideLabel: ".hide-label" } };
    const own = { selfSelector: ".button", conditionSelectors: { stretch: ".stretch" }, partSelectors: { content: ".content" } };

    it("should add the conditions of the included documentation", () => {
        const resolved = resolveCssSelectors(button, own, { labelled: labelledSelectors });

        expect(resolved.conditionSelectors).to.deep.equal({ hideLabel: ".hide-label", stretch: ".stretch" });
        expect(resolved.partSelectors).to.deep.equal({ content: ".content" });
        expect(resolved.selfSelector).to.equal(".button");
    });

    it("should add the conditions of what an included documentation includes", () => {
        const labelledButton = defineDocumentation({
            id: "labelledButton",
            contract: { include: [labelled], properties: [], slots: [] },
        });
        const outer = defineDocumentation({
            id: "outer",
            contract: { include: [labelledButton], properties: [], slots: [] },
        });

        const resolved = resolveCssSelectors(outer, { selfSelector: ".outer", conditionSelectors: {}, partSelectors: {} }, { labelledButton: { conditionSelectors: {} }, labelled: labelledSelectors });

        expect(resolved.conditionSelectors).to.deep.equal({ hideLabel: ".hide-label" });
    });

    it("should throw when an included documentation has no selectors", () => {
        expect(() => resolveCssSelectors(button, own, {})).to.throw('"button" includes "labelled", which has no selectors');
    });

    it("should throw when the selectors of an included documentation lack a condition", () => {
        expect(() => resolveCssSelectors(button, own, { labelled: { conditionSelectors: {} } })).to.throw('no condition "hideLabel"');
    });

    it("should throw when a component defines a condition that it includes", () => {
        const redefined = { ...own, conditionSelectors: { stretch: ".stretch", hideLabel: ".hidden" } };

        expect(() => resolveCssSelectors(button, redefined, { labelled: labelledSelectors })).to.throw('defines the condition "hideLabel"');
    });
});
