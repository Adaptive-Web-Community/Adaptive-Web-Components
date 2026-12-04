import { expect } from "chai";
import { ContractPropertyKind } from "./contract.js";
import { defineDocumentation } from "./documentation.js";
import { partWhenHolds, validatePartWhens } from "./structure.js";

const contract = {
    properties: [
        { id: "readOnly", kind: ContractPropertyKind.boolean },
        { id: "type", kind: ContractPropertyKind.enum, enumValues: [{ id: "text" }, { id: "password" }] },
        { id: "value", kind: ContractPropertyKind.string, nullable: true },
        { id: "maxLength", kind: ContractPropertyKind.number },
    ],
    slots: [],
} as const;

const textInput = {
    id: "textInput",
    contract: {
        properties: [{ id: "readOnly", kind: ContractPropertyKind.boolean }],
        slots: [],
    },
} as const;

describe("partWhenHolds", () => {
    const valueOf = (propertyId: string): unknown => ({ readOnly: true, type: "password", value: "a", maxLength: 8 })[propertyId];

    it("should hold when the part is always present", () => {
        expect(partWhenHolds(undefined, valueOf)).to.equal(true);
    });

    it("should hold when the boolean is that value", () => {
        expect(partWhenHolds({ property: "readOnly", boolean: true }, valueOf)).to.equal(true);
        expect(partWhenHolds({ property: "readOnly", boolean: false }, valueOf)).to.equal(false);
    });

    it("should hold when the property equals the value", () => {
        expect(partWhenHolds({ property: "type", equals: "password" }, valueOf)).to.equal(true);
        expect(partWhenHolds({ property: "type", equals: "text" }, valueOf)).to.equal(false);
    });

    it("should hold when the property is or isn't null", () => {
        expect(partWhenHolds({ property: "value", nonNull: true }, valueOf)).to.equal(true);
        expect(partWhenHolds({ property: "value", nonNull: false }, () => null)).to.equal(true);
        expect(partWhenHolds({ property: "value", nonNull: true }, () => null)).to.equal(false);
    });

    it("should hold when every clause holds", () => {
        const when = [{ property: "value", nonNull: true }, { property: "readOnly", boolean: false }] as const;

        expect(partWhenHolds(when, valueOf)).to.equal(false);
        expect(partWhenHolds(when, propertyId => (propertyId === "value" ? "a" : false))).to.equal(true);
    });
});

describe("validatePartWhens", () => {
    it("should allow a boolean, an equality, and a null check, including a property of an included contract", () => {
        expect(() =>
            validatePartWhens(
                {
                    parts: {
                        readOnly: { when: { property: "readOnly", boolean: true } },
                        password: { when: { property: "type", equals: "password" } },
                        clear: { when: { property: "value", nonNull: true } },
                    },
                },
                { include: [textInput], properties: contract.properties.slice(1), slots: [] },
            ),
        ).not.to.throw();
    });

    it("should throw when the property is not on the contract", () => {
        expect(() => validatePartWhens({ parts: { clear: { when: { property: "missing", nonNull: true } } } }, contract)).to.throw(
            'Structure part "clear" is present when "missing"',
        );
    });

    it("should throw when a boolean test is not a boolean property", () => {
        expect(() => validatePartWhens({ parts: { clear: { when: { property: "value", boolean: true } } } }, contract)).to.throw(
            'tests "value" as a boolean',
        );
    });

    it("should throw when an equality is not one of the enumerated values", () => {
        expect(() => validatePartWhens({ parts: { kind: { when: { property: "type", equals: "email" } } } }, contract)).to.throw(
            'equals "email"',
        );
    });

    it("should throw when a null check is on a property that always has a value", () => {
        expect(() => validatePartWhens({ parts: { limit: { when: { property: "maxLength", nonNull: true } } } }, contract)).to.throw(
            'tests whether "maxLength" is null',
        );
    });

    it("should throw when the when is empty", () => {
        expect(() => validatePartWhens({ parts: { clear: { when: [] } } }, contract)).to.throw('Structure part "clear" has an empty when.');
    });
});

describe("defineDocumentation", () => {
    it("should throw when a part is present on a property the contract doesn't have", () => {
        expect(() =>
            defineDocumentation({
                id: "field",
                structure: { parts: { clear: { when: { property: "value", nonNull: true } } } },
                contract: { properties: [], slots: [] },
            }),
        ).to.throw('Structure part "clear" is present when "value"');
    });
});
