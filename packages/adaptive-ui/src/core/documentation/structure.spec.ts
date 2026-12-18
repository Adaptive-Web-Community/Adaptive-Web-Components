import { expect } from "chai";
import { ContractPropertyKind } from "./contract.js";
import { defineDocumentation } from "./documentation.js";
import {
    type ComponentPartId,
    type Structure,
    type StructurePartId,
    type StructureSlotId,
    partWhenHolds,
    structureNodes,
    structureParts,
    structureSlots,
    unplacedSlots,
    validatePartWhens,
    validateStructureSlots,
} from "./structure.js";

const contract = {
    properties: [
        { id: "readOnly", kind: ContractPropertyKind.boolean },
        { id: "type", kind: ContractPropertyKind.enum, enumValues: [{ id: "text" }, { id: "password" }] },
        { id: "value", kind: ContractPropertyKind.string, optional: true },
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

    it("should write a label from the id when the author omits it, and keep one the author sets", () => {
        const defined = defineDocumentation({
            id: "textField",
            disambiguation: [{ id: "textArea", use: "For more than one line." }],
            structure: {
                parts: {
                    label: { slot: true, parts: { fallback: {} } },
                    control: { parts: { stepUp: {} } },
                },
            },
            contract: {
                include: [{ id: "labelled", contract: { properties: [{ id: "hideLabel", kind: ContractPropertyKind.boolean }], slots: [] } }],
                properties: [
                    {
                        id: "type",
                        kind: ContractPropertyKind.enum,
                        enumValues: [{ id: "text" }, { id: "password", label: "Password" }],
                    },
                    {
                        id: "validity",
                        kind: ContractPropertyKind.object,
                        objectProperties: [{ id: "tooShort", kind: ContractPropertyKind.boolean }],
                    },
                ],
                slots: [{ id: "start", label: "Before" }, { id: "label" }],
            },
        });

        expect(defined.label).to.equal("Text Field");
        expect(defined.disambiguation[0].label).to.equal("Text Area");
        expect(defined.contract.slots[0].label).to.equal("Before");
        expect(defined.contract.properties[0].label).to.equal("Type");
        expect(defined.contract.properties[0].enumValues[0].label).to.equal("Text");
        expect(defined.contract.properties[0].enumValues[1].label).to.equal("Password");
        expect(defined.contract.properties[1].objectProperties[0].label).to.equal("Too Short");
        expect(defined.contract.include[0].contract.properties[0].label).to.equal("Hide Label");
        expect(defined.structure.parts.control.label).to.equal("Control");
        expect(defined.structure.parts.control.parts.stepUp.label).to.equal("Step Up");
        expect(defined.structure.parts.label.slot).to.equal(true);
        expect("label" in defined.structure.parts.label).to.equal(false);
        expect(defined.structure.parts.label.parts.fallback.label).to.equal("Fallback");

        const authored: "UI Toggle" = defineDocumentation({ id: "uiToggle", label: "UI Toggle", contract: { properties: [], slots: [] } }).label;
        expect(authored).to.equal("UI Toggle");
        const propertyId: "type" = defined.contract.properties[0].id;
        expect(propertyId).to.equal("type");
    });
});

describe("structure nodes", () => {
    const structure = {
        parts: {
            label: { parts: { label: { slot: true } } },
            root: {
                interactive: true,
                parts: {
                    start: { slot: true },
                    control: { indicatesFocus: true },
                    action: { component: { id: "button" }, when: { property: "value", nonNull: true } },
                    end: { slot: true, parts: { fallback: {} } },
                },
            },
        },
    } as const satisfies Structure;

    it("should list parts and slots in the order written, with where each is", () => {
        expect(structureNodes(structure).map(({ kind, id, parent }) => [kind, id, parent])).to.deep.equal([
            ["part", "label", undefined],
            ["slot", "label", "label"],
            ["part", "root", undefined],
            ["slot", "start", "root"],
            ["part", "control", "root"],
            ["part", "action", "root"],
            ["slot", "end", "root"],
            ["part", "fallback", "root"],
        ]);
    });

    it("should list only the parts, or only the slots", () => {
        expect(structureParts(structure).map(({ id }) => id)).to.deep.equal(["label", "root", "control", "action", "fallback"]);
        expect(structureSlots(structure).map(({ id }) => id)).to.deep.equal(["label", "start", "end"]);
    });

    it("should type part ids without slot ids, and slot ids without part ids", () => {
        const partIds: StructurePartId<typeof structure>[] = ["label", "root", "control", "action", "fallback"];
        const slotIds: StructureSlotId<typeof structure>[] = ["label", "start", "end"];
        const componentPartIds: ComponentPartId<typeof structure>[] = ["action"];
        // @ts-expect-error a slot is not a part
        const notPart: StructurePartId<typeof structure> = "start";
        // @ts-expect-error a part is not a slot
        const notSlot: StructureSlotId<typeof structure> = "root";
        // @ts-expect-error an element is not a component part
        const notComponent: ComponentPartId<typeof structure> = "control";
        expect([partIds, slotIds, componentPartIds, notPart, notSlot, notComponent]).to.have.length(6);
    });

    it("should not allow a component part to say that it is interactive, indicates focus, or has parts", () => {
        const parts = {
            // @ts-expect-error the component says whether it is interactive
            interactive: { component: { id: "button" }, interactive: true },
            // @ts-expect-error the component says where it shows focus
            focus: { component: { id: "button" }, indicatesFocus: false },
            // @ts-expect-error the component owns what is inside it
            inside: { component: { id: "button" }, parts: { icon: {} } },
            // @ts-expect-error a slot has no label, and its content is the consumer's
            slot: { slot: true, interactive: true },
            // @ts-expect-error an element is not a component
            element: { interactive: true, component: undefined, slot: true },
        } satisfies Structure["parts"];
        expect(Object.keys(parts)).to.have.length(5);
    });

    it("should throw when a part id or a slot id is used twice", () => {
        expect(() => structureNodes({ parts: { a: { parts: { b: {} } }, c: { parts: { b: {} } } } })).to.throw('Structure part "b" is used more than once');
        expect(() => structureNodes({ parts: { a: { parts: { b: { slot: true } } }, c: { parts: { b: { slot: true } } } } })).to.throw(
            'Structure slot "b" is placed more than once',
        );
    });

    it("should allow a part and a slot of the same id", () => {
        expect(() => structureNodes({ parts: { label: { parts: { label: { slot: true } } } } })).not.to.throw();
    });
});

describe("validateStructureSlots", () => {
    const slotted = { properties: [], slots: [{ id: "start" }, { id: "end" }] };

    it("should allow a slot of the contract, and a slot of what it includes", () => {
        expect(() => validateStructureSlots({ parts: { start: { slot: true } } }, slotted)).not.to.throw();
        expect(() =>
            validateStructureSlots(
                { parts: { start: { slot: true } } },
                { include: [{ id: "slotted", contract: slotted }], properties: [], slots: [] },
            ),
        ).not.to.throw();
    });

    it("should throw when the contract doesn't have the slot", () => {
        expect(() => validateStructureSlots({ parts: { middle: { slot: true } } }, slotted)).to.throw('places the slot "middle"');
        expect(() => validateStructureSlots({ parts: { start: { slot: true } } })).to.throw('places the slot "start"');
    });

    it("should say which slots of the contract are not placed", () => {
        expect(unplacedSlots({ parts: { start: { slot: true } } }, slotted)).to.deep.equal(["end"]);
        expect(unplacedSlots({}, undefined)).to.deep.equal([]);
    });

    it("should check the when of a slot", () => {
        expect(() =>
            validatePartWhens({ parts: { start: { slot: true, when: { property: "missing", nonNull: true } } } }, slotted),
        ).to.throw('Structure slot "start" is present when "missing"');
    });
});
