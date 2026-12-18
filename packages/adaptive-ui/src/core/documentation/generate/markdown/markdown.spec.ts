import { expect } from "chai";
import {
    ContractPropertyKind,
    RuleSeverity,
    RuleStance,
    type Documentation,
} from "../../index.js";
import { generateMarkdownSource, markdownConvention, renderMarkdown } from "./markdown.js";

const sampleDocumentation = {
    id: "sample",
    definition: "A **sample** triggers an action for projection tests.",
    structure: {
        parts: {
            content: {
                label: "Content",
            },
        },
    },
    contract: {
        properties: [
            {
                id: "disabled",
                kind: ContractPropertyKind.boolean,
                label: "Disabled",
            },
            {
                id: "hideLabel",
                kind: ContractPropertyKind.boolean,
                label: "Hide label",
            },
        ],
        slots: [
            {
                id: "default",
                label: "Default",
                description: "Primary label.",
            },
        ],
    },
    usage: {
        rules: [
            {
                id: "hideLabelAccessibleName",
                stance: RuleStance.do,
                severity: RuleSeverity.must,
                text: "Provide an accessible name.",
            },
            {
                id: "noVagueCritical",
                stance: RuleStance.dont,
                severity: RuleSeverity.must,
                text: "Avoid vague labels on critical actions.",
            },
        ],
    },
    changelog: [
        {
            date: "2026-11-12",
            author: "test",
            summary: "Fixture for markdown projection.",
            changeKind: "structure",
        },
    ],
} satisfies Documentation;

describe("markdownConvention", () => {
    it("should name the generated Markdown file beside the documentation module", () => {
        expect(markdownConvention.generatedFileName("button")).to.equal("button.documentation.generated.md");
    });
});

describe("generateMarkdownSource", () => {
    it("should put the rendered Markdown under a header that names its source", () => {
        const source = generateMarkdownSource(sampleDocumentation, { sourceModule: "src/Sample/sample.documentation.ts" });

        expect(source).to.match(/^<!--\nThis file is generated from src\/Sample\/sample\.documentation\.ts\nby @adaptive-web\/adaptive-ui\. Do not edit directly\.\n-->\n/);
        expect(source.endsWith(renderMarkdown(sampleDocumentation))).to.equal(true);
    });
});

describe("renderMarkdown", () => {
    it("should render documentation with canonical section order", () => {
        const md = renderMarkdown(sampleDocumentation);

        const definitionIndex = md.indexOf("triggers an action");
        const usageIndex = md.indexOf("## Usage");
        const structureIndex = md.indexOf("## Structure");
        const contractIndex = md.indexOf("## Properties");

        expect(definitionIndex).to.be.greaterThan(-1);
        expect(usageIndex).to.be.greaterThan(definitionIndex);
        expect(structureIndex).to.be.greaterThan(usageIndex);
        expect(contractIndex).to.be.greaterThan(structureIndex);
        expect(md).to.include("#### Do (MUST)");
        expect(md).to.include("#### Don't (MUST)");
        expect(md).to.include("### Content");
        expect(md).not.to.include("### Conditions");
        expect(md).to.include("## Slots");
        expect(md).to.include("Documentation changelog");
    });

    it("should render when a part is present", () => {
        const md = renderMarkdown({
            id: "field",
            structure: {
                parts: {
                    readOnly: { when: { property: "readOnly", boolean: true } },
                    clear: { when: [{ property: "value", nonNull: true }, { property: "readOnly", boolean: false }] },
                },
            },
            contract: {
                properties: [
                    { id: "readOnly", kind: ContractPropertyKind.boolean },
                    { id: "value", kind: ContractPropertyKind.string, optional: true },
                ],
                slots: [],
            },
        });

        expect(md).to.include("Present when `readOnly` is true.");
        expect(md).to.include("Present when `value` is non-null, and `readOnly` is false.");
    });

    it("should render the place of a slot and an instance of a component", () => {
        const md = renderMarkdown({
            id: "field",
            structure: {
                parts: {
                    root: { parts: { start: { slot: true }, action: { component: { id: "button" } } } },
                },
            },
            contract: { properties: [], slots: [{ id: "start" }] },
        });

        expect(md).to.include("### Start (slot)");
        expect(md).to.include("The content of the `start` slot goes here.");
        expect(md).to.include("Component: `Button`");
    });

    it("should render the remarks after the definition", () => {
        const md = renderMarkdown({ id: "field", definition: "A definition.", remarks: "Some remarks." });

        expect(md.indexOf("A definition.")).to.be.greaterThan(-1);
        expect(md.indexOf("Some remarks.")).to.be.greaterThan(md.indexOf("A definition."));
    });

    it("should render the properties and slots of an included contract, and an optional type", () => {
        const md = renderMarkdown({
            id: "field",
            contract: {
                include: [
                    {
                        id: "textInput",
                        contract: {
                            properties: [{ id: "name", kind: ContractPropertyKind.string, optional: true }],
                            slots: [{ id: "label", description: "The label." }],
                        },
                    },
                ],
                properties: [{ id: "pattern", kind: ContractPropertyKind.string }],
                slots: [],
            },
        });

        expect(md).to.include("### Name");
        expect(md).to.include("Type: `string` (optional)");
        expect(md).to.include("### Pattern");
        expect(md).to.include("### Label");
    });

    it("should render a property's default, including one kept from an included contract", () => {
        const md = renderMarkdown({
            id: "search",
            contract: {
                include: [
                    {
                        id: "textInput",
                        contract: {
                            properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, default: false }],
                            slots: [],
                        },
                    },
                ],
                properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, description: "Disabled in a search." }],
                slots: [],
            },
        });

        expect(md).to.include("Default: `false`");
        expect(md).to.include("Disabled in a search.");
    });
});
