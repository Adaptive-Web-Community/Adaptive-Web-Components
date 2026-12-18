import { expect } from "chai";
import {
    applyContractDefaults,
    type BooleanContractProperty,
    type Contract,
    ContractPropertyKind,
    defineDocumentation,
    isConditionProperty,
    resolveContract,
    type WithContractDefaults,
} from "./index.js";

const textInput = {
    id: "textInput",
    contract: {
        properties: [
            { id: "disabled", kind: ContractPropertyKind.boolean, description: "Whether it is disabled." },
            { id: "name", kind: ContractPropertyKind.string, optional: true, description: "The name in the form data." },
        ],
        slots: [{ id: "label", description: "The label." }],
    },
} as const;

describe("resolveContract", () => {
    it("should return the own properties and slots of a contract without includes", () => {
        const contract: Contract = { properties: [{ id: "a", kind: ContractPropertyKind.boolean }], slots: [] };

        expect(resolveContract(contract).properties.map(property => property.id)).to.deep.equal(["a"]);
    });

    it("should put what is included before the own properties and slots", () => {
        const resolved = resolveContract({
            include: [textInput],
            properties: [{ id: "type", kind: ContractPropertyKind.string }],
            slots: [{ id: "start" }],
        });

        expect(resolved.properties.map(property => property.id)).to.deep.equal(["disabled", "name", "type"]);
        expect(resolved.slots.map(slot => slot.id)).to.deep.equal(["label", "start"]);
    });

    it("should include what an included contract includes", () => {
        const search = {
            id: "search",
            contract: { include: [textInput], properties: [{ id: "clearable", kind: ContractPropertyKind.boolean }], slots: [] },
        };

        const resolved = resolveContract({ include: [search], properties: [], slots: [] });

        expect(resolved.properties.map(property => property.id)).to.deep.equal(["disabled", "name", "clearable"]);
    });

    it("should let an own property change the text of an included one, in its place", () => {
        const resolved = resolveContract({
            include: [textInput],
            properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, description: "Disabled in a search." }],
            slots: [],
        });

        expect(resolved.properties.map(property => property.id)).to.deep.equal(["disabled", "name"]);
        expect(resolved.properties[0].description).to.equal("Disabled in a search.");
    });

    it("should throw when an own property changes the kind of an included one", () => {
        expect(() =>
            resolveContract({
                include: [textInput],
                properties: [{ id: "disabled", kind: ContractPropertyKind.string }],
                slots: [],
            }),
        ).to.throw('Contract property "disabled" overrides the included one');
    });

    it("should throw when an own property changes whether an included one is optional", () => {
        expect(() =>
            resolveContract({
                include: [textInput],
                properties: [{ id: "name", kind: ContractPropertyKind.string }],
                slots: [],
            }),
        ).to.throw('Contract property "name" overrides the included one');
    });

    it("should keep an included default when the override does not restate it", () => {
        const resolved = resolveContract({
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
        });

        expect(resolved.properties[0].default).to.equal(false);
        expect(resolved.properties[0].description).to.equal("Disabled in a search.");
    });

    it("should throw when an own property changes the default of an included one", () => {
        expect(() =>
            resolveContract({
                include: [
                    {
                        id: "textInput",
                        contract: {
                            properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, default: false }],
                            slots: [],
                        },
                    },
                ],
                properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, default: true }],
                slots: [],
            }),
        ).to.throw('Contract property "disabled" overrides the included one');
    });

    it("should let an own property add a default an included one does not have", () => {
        const resolved = resolveContract({
            include: [textInput],
            properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, default: false }],
            slots: [],
        });

        expect(resolved.properties[0].default).to.equal(false);
    });

    it("should throw when an own property changes whether an included one is a condition", () => {
        expect(() =>
            resolveContract({
                include: [textInput],
                properties: [{ id: "disabled", kind: ContractPropertyKind.boolean, asCondition: false }],
                slots: [],
            }),
        ).to.throw('Contract property "disabled" overrides the included one');
    });
});

describe("isConditionProperty", () => {
    it("should be a condition for a boolean or an enumerated property", () => {
        expect(isConditionProperty({ id: "checked", kind: ContractPropertyKind.boolean })).to.equal(true);
        expect(isConditionProperty({ id: "orientation", kind: ContractPropertyKind.enum, enumValues: [{ id: "vertical" }] })).to.equal(true);
    });

    it("should not be a condition for a string, a number, or an object property", () => {
        expect(isConditionProperty({ id: "label", kind: ContractPropertyKind.string })).to.equal(false);
        expect(isConditionProperty({ id: "maxLength", kind: ContractPropertyKind.number })).to.equal(false);
        expect(isConditionProperty({ id: "range", kind: ContractPropertyKind.object })).to.equal(false);
    });

    it("should not be a condition for a property with asCondition false", () => {
        expect(isConditionProperty({ id: "defaultPressed", kind: ContractPropertyKind.boolean, asCondition: false })).to.equal(false);
    });
});

describe("a property default", () => {
    it("should throw when a default is null and the property always has a value", () => {
        expect(() =>
            defineDocumentation({
                id: "field",
                contract: { properties: [{ id: "name", kind: ContractPropertyKind.string, default: null }], slots: [] },
            }),
        ).to.throw('Contract property "name" defaults to null');
    });

    it("should throw when an enumerated default is not one of its values", () => {
        expect(() =>
            defineDocumentation({
                id: "button",
                contract: {
                    properties: [
                        {
                            id: "type",
                            kind: ContractPropertyKind.enum,
                            enumValues: [{ id: "button" }, { id: "submit" }],
                            default: "reset",
                        },
                    ],
                    slots: [],
                },
            }),
        ).to.throw('defaults to "reset", which is not one of its values');
    });

    it("should throw when an object default misses a field", () => {
        expect(() =>
            defineDocumentation({
                id: "field",
                contract: {
                    properties: [
                        {
                            id: "validity",
                            kind: ContractPropertyKind.object,
                            objectProperties: [
                                { id: "tooShort", kind: ContractPropertyKind.boolean },
                                { id: "tooLong", kind: ContractPropertyKind.boolean },
                            ],
                            default: { tooShort: false },
                        },
                    ],
                    slots: [],
                },
            }),
        ).to.throw('defaults without "tooLong"');
    });

    it("should reject a default of the wrong kind", () => {
        // @ts-expect-error a boolean defaults to a boolean
        const property: BooleanContractProperty = { id: "disabled", kind: ContractPropertyKind.boolean, default: "no" };
        expect(property.id).to.equal("disabled");
    });
});

describe("applyContractDefaults", () => {
    const defaults = { disabled: false, type: "button" } as const;
    type Button = { disabled: boolean; type: string; name: string | null };

    it("should fill an omitted property from the defaults and keep a value the author set, including null", () => {
        const props: WithContractDefaults<Button, typeof defaults> = { name: null, type: "submit" };

        expect(applyContractDefaults(defaults, props)).to.deep.equal({ disabled: false, type: "submit", name: null });
        expect(applyContractDefaults(defaults, { name: "query", disabled: undefined })).to.deep.equal({
            disabled: false,
            type: "button",
            name: "query",
        });
    });

    it("should require a property that has no default", () => {
        // @ts-expect-error name has no default, so the binding has to pass it
        const omitted: WithContractDefaults<Button, typeof defaults> = { disabled: true };
        expect(omitted.disabled).to.equal(true);
    });
});
