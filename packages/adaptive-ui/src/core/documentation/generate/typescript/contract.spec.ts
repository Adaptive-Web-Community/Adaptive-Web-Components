import { expect } from "chai";
import { ContractPropertyKind, type Documentation } from "../../index.js";
import { typeScriptContractConvention, generateTypeScriptContractSource } from "./contract.js";

const buttonLikeDoc = {
    id: "button",
    structure: {
        parts: {
            content: {
                label: "Content",
                description: "The default slot label.",
            },
        },
    },
    contract: {
        properties: [
            {
                id: "disabled",
                kind: ContractPropertyKind.boolean,
                label: "Disabled",
                description: "Cannot be activated.",
            },
            {
                id: "type",
                kind: ContractPropertyKind.enum,
                label: "Type",
                description: "Form participation.",
                enumValues: [
                    { id: "button", description: "Plain button." },
                    { id: "submit", description: "Submits." },
                ],
            },
            {
                id: "hideLabel",
                kind: ContractPropertyKind.boolean,
                label: "Hide Label",
                description: "Hides visible label.",
            },
        ],
        slots: [
            { id: "default", label: "Default" },
            { id: "start", label: "Start" },
        ],
    },
} satisfies Documentation;

describe("typeScriptContractConvention", () => {
    it("should map kebab-case module basenames to camelCase documentation exports", () => {
        expect(typeScriptContractConvention.documentationExportName("text-field")).to.equal("textFieldDocumentation");
        expect(typeScriptContractConvention.documentationExportName("button")).to.equal("buttonDocumentation");
        expect(typeScriptContractConvention.generatedFileName("button")).to.equal("button.contract.generated.ts");
    });

    it("should take the module basename from a documentation file of any script extension", () => {
        for (const extension of ["ts", "js", "mts", "mjs"]) {
            expect(typeScriptContractConvention.moduleBasename(`text-field.documentation.${extension}`)).to.equal("text-field");
        }
    });
});

describe("generateTypeScriptContractSource", () => {
    it("should emit parts, enumerated type, and contract interface without relative imports", () => {
        const source = generateTypeScriptContractSource(buttonLikeDoc);

        expect(source).to.include("export const ButtonParts");
        expect(source).to.include('content: "content"');
        expect(source).to.include("export const ButtonSlots");
        expect(source).to.include('start: "start"');
        expect(source).to.include('default: ""');
        expect(source).to.include("export const ButtonType");
        expect(source).to.include("export type ButtonType = (typeof ButtonType)");
        expect(source).to.not.include("import ");
        expect(source).to.include("export interface ButtonContract");
        expect(source).to.include("export const ButtonDefaults = {} as const satisfies Partial<ButtonContract>;");
        expect(source).to.include("disabled: boolean");
        expect(source).to.include("type: ButtonType");
        expect(source).to.include("hideLabel: boolean");
        expect(source).to.include("Do not edit directly");
    });

    it("should type an optional property as `| null`", () => {
        const source = generateTypeScriptContractSource({
            id: "field",
            contract: {
                properties: [
                    { id: "name", kind: ContractPropertyKind.string, optional: true },
                    { id: "disabled", kind: ContractPropertyKind.boolean },
                ],
                slots: [],
            },
        });

        expect(source).to.include("name: string | null;");
        expect(source).to.include("disabled: boolean;");
    });

    it("should type an optional property as a property the caller may omit", () => {
        const source = generateTypeScriptContractSource(
            {
                id: "field",
                contract: {
                    properties: [
                        { id: "name", kind: ContractPropertyKind.string, optional: true, default: null },
                        { id: "disabled", kind: ContractPropertyKind.boolean },
                    ],
                    slots: [],
                },
            },
            { optionalProperties: "optional" },
        );

        expect(source).to.include("name?: string;");
        expect(source).to.not.include("name: string | null;");
        expect(source).to.not.include("@defaultValue null");
        expect(source).to.not.include("name: null,");
        expect(source).to.include("disabled: boolean;");
    });

    it("should put the remarks on the contract, keeping its paragraphs", () => {
        const source = generateTypeScriptContractSource({
            id: "field",
            definition: "A field.",
            remarks: "First paragraph.\n\nSecond, with `*/` in it.",
            contract: { properties: [{ id: "disabled", kind: ContractPropertyKind.boolean }], slots: [] },
        });

        expect(source).to.include(
            [
                "/**",
                " * A field.",
                " *",
                " * @remarks",
                " * First paragraph.",
                " *",
                " * Second, with `*\\/` in it.",
                " *",
                " * @public",
                " */",
                "export interface FieldContract {",
            ].join("\n"),
        );
    });

    it("should describe the contract with the definition, not as the contract of an element", () => {
        const source = generateTypeScriptContractSource({
            id: "textInput",
            definition: "A field the user types text in.",
            structure: { parts: { control: { description: "The control." } } },
            contract: { properties: [], slots: [{ id: "label" }] },
        });

        expect(source).to.include("/**\n * A field the user types text in.\n *\n * @public\n */\nexport interface TextInputContract");
        expect(source).to.include("Part names of **Text Input**.");
        expect(source).to.include(" * @remarks\n * Keys are structure ids; values are kebab-case.");
        expect(source).to.include(" * Slot names of **Text Input**.\n *\n * @remarks\n * Keys are structure ids; values are kebab-case.");
        expect(source).to.not.include("Element");
    });

    it("should say what the contract is of without a definition", () => {
        const source = generateTypeScriptContractSource({ id: "textInput", contract: { properties: [], slots: [] } });

        expect(source).to.include(" * The contract of Text Input.");
    });

    it("should key a slot named in kebab-case by its camelCase id, with the slot name as its value", () => {
        const source = generateTypeScriptContractSource({
            id: "numberField",
            contract: { properties: [], slots: [{ id: "step-up-glyph" }, { id: "default" }] },
        });

        expect(source).to.include('stepUpGlyph: "step-up-glyph",');
        expect(source).to.include('default: "",');
    });

    describe("with slot properties", () => {
        const button = {
            id: "button",
            contract: { properties: [], slots: [{ id: "default" }, { id: "start", description: "The start." }, { id: "step-up-glyph" }] },
        };

        it("should have an optional property for each slot, typed by the content type the interface takes", () => {
            const source = generateTypeScriptContractSource(button, { slotProperties: { defaultProperty: "children" } });

            expect(source).to.include("export interface ButtonContract<TSlot = unknown> {");
            expect(source).to.include("children?: TSlot;");
            expect(source).to.include("slotStart?: TSlot;");
            expect(source).to.include("slotStepUpGlyph?: TSlot;");
        });

        it("should name the property of a slot with the prefix, and the default slot with it too when it has no property of its own", () => {
            const source = generateTypeScriptContractSource(button, { slotProperties: { prefix: "content" } });

            expect(source).to.include("contentDefault?: TSlot;");
            expect(source).to.include("contentStart?: TSlot;");
        });

        it("should not take a content type when the contract has no slots", () => {
            const source = generateTypeScriptContractSource({ id: "switch", contract: { properties: [], slots: [] } }, { slotProperties: {} });

            expect(source).to.include("export interface SwitchContract {");
            expect(source).to.not.include("TSlot");
        });
    });

    it("should have no property for a slot, and take no content type, unless asked", () => {
        const source = generateTypeScriptContractSource({
            id: "button",
            contract: { properties: [], slots: [{ id: "default" }, { id: "start" }] },
        });

        expect(source).to.include("export interface ButtonContract {");
        expect(source).to.not.include("TSlot");
        expect(source).to.not.include("slotStart");
    });

    it("should key a part by its structure id, with a kebab-case DOM name as its value", () => {
        const source = generateTypeScriptContractSource({
            id: "numberField",
            structure: {
                parts: {
                    root: { description: "Root." },
                    controls: {
                        description: "Controls.",
                        parts: {
                            stepUp: { description: "Step up." },
                            stepDown: { description: "Step down." },
                        },
                    },
                },
            },
            contract: { properties: [], slots: [] },
        });

        expect(source).to.include('stepUp: "step-up",');
        expect(source).to.include('stepDown: "step-down",');
        expect(source).to.include('root: "root",');
    });

    it("should omit a part that is a component, and keep a part shown when a slot is empty", () => {
        const source = generateTypeScriptContractSource({
            id: "carousel",
            structure: {
                parts: {
                    root: {
                        description: "The root.",
                        parts: { action: { component: { id: "button" }, description: "The action." } },
                    },
                    label: { slot: true, parts: { fallback: { description: "The fallback." } } },
                },
            },
            contract: { properties: [], slots: [{ id: "label" }] },
        });

        expect(source).to.include('root: "root",');
        expect(source).to.include('fallback: "fallback",');
        expect(source).to.not.include('action: "action"');
    });

    it("should not have remarks without them", () => {
        const source = generateTypeScriptContractSource({
            id: "field",
            contract: { properties: [], slots: [] },
        });

        expect(source).to.not.include("@remarks");
    });

    it("should not need a structure", () => {
        const source = generateTypeScriptContractSource({
            id: "textInput",
            contract: { properties: [{ id: "required", kind: ContractPropertyKind.boolean }], slots: [] },
        });

        expect(source).to.not.include("TextInputParts");
        expect(source).to.include("export interface TextInputContract {");
    });

    describe("with an included contract", () => {
        const textInput = {
            id: "textInput",
            contract: {
                properties: [{ id: "required", kind: ContractPropertyKind.boolean }],
                slots: [{ id: "label" }],
            },
        };
        const textField = {
            id: "textField",
            contract: {
                include: [textInput],
                properties: [{ id: "pattern", kind: ContractPropertyKind.string }],
                slots: [{ id: "start" }],
            },
        };

        it("should extend its generated contract, imported from its module, and list only its own properties", () => {
            const source = generateTypeScriptContractSource(textField, {
                includeModules: { textInput: "../text-input/text-input.contract.generated.js" },
            });

            expect(source).to.include(
                'import { TextInputDefaults, type TextInputContract } from "../text-input/text-input.contract.generated.js";',
            );
            expect(source).to.include("...TextInputDefaults,");
            expect(source).to.include("export interface TextFieldContract extends TextInputContract {");
            expect(source).to.include("pattern: string;");
            expect(source).to.not.include("required: boolean;");
        });

        it("should have the included slots in its slot names", () => {
            const source = generateTypeScriptContractSource(textField, {
                includeModules: { textInput: "../text-input/text-input.contract.generated.js" },
            });

            expect(source).to.include('label: "label"');
            expect(source).to.include('start: "start"');
        });

        it("should document a default on the interface and emit it on the defaults, using the enum const", () => {
            const source = generateTypeScriptContractSource({
                id: "button",
                contract: {
                    properties: [
                        { id: "disabled", kind: ContractPropertyKind.boolean, description: "Cannot be activated.", default: false },
                        {
                            id: "type",
                            kind: ContractPropertyKind.enum,
                            enumValues: [{ id: "button" }, { id: "submit" }],
                            default: "button",
                        },
                        { id: "name", kind: ContractPropertyKind.string, optional: true, default: null },
                    ],
                    slots: [],
                },
            });

            expect(source).to.include("     * Cannot be activated.\n     *\n     * @defaultValue false");
            expect(source).to.include("@defaultValue button");
            expect(source).to.include("@defaultValue null");
            expect(source).to.include("disabled: false,");
            expect(source).to.include("type: ButtonType.button,");
            expect(source).to.include("name: null,");
            expect(source).to.include("} as const satisfies Partial<ButtonContract>;");
        });

        it("should throw when the module of an included contract isn't given", () => {
            expect(() => generateTypeScriptContractSource(textField)).to.throw('includes "textInput"');
        });
    });
});
