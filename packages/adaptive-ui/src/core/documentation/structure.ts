import { type Contract, type ContractProperty, isNullableProperty, resolveContract } from "./contract.js";
import type { DocRef } from "./doc-ref.js";

/**
 * One clause of {@link ElementPartDefinition.when}: a boolean, an equality, or a null check on a contract property.
 *
 * @remarks
 * A boolean clause is `{ property: "readOnly", boolean: true }`. An equality is `{ property: "type", equals: "password" }`. A null check is
 * `{ property: "value", nonNull: true }`, or `nonNull: false` when the property is null. A clause names one property and has one result for
 * a value of it.
 *
 * @public
 */
export type PartWhen =
    | {
          /**
           * Id of the contract property.
           */
          readonly property: string;

          /**
           * The part is present when the property is this boolean.
           */
          readonly boolean: boolean;
      }
    | {
          /**
           * Id of the contract property.
           */
          readonly property: string;

          /**
           * The part is present when the property equals this value. An enumerated property equals one of its value ids.
           */
          readonly equals: string | number;
      }
    | {
          /**
           * Id of the contract property.
           */
          readonly property: string;

          /**
           * `true` when the part is present because the property has a value. `false` when it is present because the property is null.
           */
          readonly nonNull: boolean;
      };

/**
 * The parts below a node of the structure, and whether each is a part or a place for a slot.
 *
 * @public
 */
export type StructureNodes = Record<string, StructureNode>;

/**
 * A part that is an element of the component, which a style can address and which can act or show focus.
 *
 * @public
 */
export interface ElementPartDefinition {
    /**
     * Display label for docs. {@link defineDocumentation} writes the one made from the part id when this is omitted (`stepUp` is `Step Up`).
     */
    readonly label?: string;

    /**
     * Purpose of the part (Markdown).
     */
    readonly description?: string;

    /**
     * The part does something when the user acts on it (for example handles a click), so it can present as interactive.
     *
     * @remarks
     * An explicit value is the part's own. Omitted, the part has the value of the part it is in, and the component's omitted value is not
     * interactive. A consumer uses that effective value. The style renderer is one such consumer: it follows the value when it chooses the
     * states of a property set to a token.
     */
    readonly interactive?: boolean;

    /**
     * Focus presents on this part: the focus indicator is drawn here, which may not be the element that takes focus. A component may have more
     * than one (a stepper's up and down), each indicating at different times.
     */
    readonly indicatesFocus?: boolean;

    /**
     * The nodes inside this part, keyed by stable camelCase id (the key is the id; entries do not repeat it).
     *
     * @remarks
     * Part ids are unique across the whole structure, and slot ids are unique among the slots (a part and a slot may share an id, as a `label`
     * part holds the `label` slot). The nesting says what is inside what, for instance an interactive part inside an interactive context.
     *
     * An id is semantic, as a {@link ContractSlot.id} is. `stepUp` is the capability of stepping the value up, and `control` is the part a
     * person edits; either still fits after a redesign. In contrast, avoid anatomic names such as `upButton`, which are tied to one design
     * or one implementation.
     */
    readonly parts?: StructureNodes;

    /**
     * When the part is present. Every clause has to hold. Omit it and the part is always present.
     *
     * @remarks
     * A clause is a boolean, an equality, or a null check on a contract property ({@link PartWhen}), so it can be checked and it has one
     * result for a given value. `readOnly` is present when that property is true (`{ property: "readOnly", boolean: true }`): the part is
     * the state. `clear` is present when `value` is non-null (`{ property: "value", nonNull: true }`): the part is the capability of
     * clearing. `indicator` only says that a state is shown.
     */
    readonly when?: PartWhen | readonly PartWhen[];

    /**
     * An element is not an instance of a component (see {@link ComponentPartDefinition}), so it has none.
     */
    readonly component?: never;

    /**
     * An element is not a place for a slot (see {@link SlotPlacement}).
     */
    readonly slot?: never;
}

/**
 * A part that is an instance of another component (a button inside a carousel), which has its own documentation and structure.
 *
 * @remarks
 * The component owns what it is, what it does, and what is inside it. Whether it is interactive, where it shows focus, and its parts are in
 * its own documentation, so this part can't say them again, and can't turn them off.
 *
 * @public
 */
export interface ComponentPartDefinition {
    /**
     * The component that the part is an instance of.
     */
    readonly component: DocRef;

    /**
     * Display label for docs. {@link defineDocumentation} writes the one made from the part id when this is omitted (`stepUp` is `Step Up`).
     */
    readonly label?: string;

    /**
     * Purpose of the instance in this component (Markdown).
     */
    readonly description?: string;

    /**
     * The component owns what is inside it, so an instance has no parts of its own here.
     */
    readonly parts?: never;

    /**
     * When the part is present, as {@link ElementPartDefinition.when} is.
     */
    readonly when?: PartWhen | readonly PartWhen[];

    /**
     * The component says whether it is interactive.
     */
    readonly interactive?: never;

    /**
     * The component says where it shows focus.
     */
    readonly indicatesFocus?: never;

    /**
     * A part of a component is not a place for a slot.
     */
    readonly slot?: never;
}

/**
 * A stylable or structural part of a component: an element, or an instance of another component.
 *
 * @remarks
 * The `component` property tells them apart. Reading `interactive` or `indicatesFocus` of either is fine, and a component's is always
 * `undefined`.
 *
 * @public
 */
export type PartDefinition = ElementPartDefinition | ComponentPartDefinition;

/**
 * Where the content of a contract slot goes, keyed by the id of the slot (see {@link ContractSlot.id}).
 *
 * @remarks
 * What belongs in the slot is described once, on the contract. This only says where it is, so a template, a diagram, or an agent can place
 * the content, and it has no label or description, no `interactive` or `indicatesFocus` (the consumer decides what the content is), and no
 * `component`. Content the consumer fills in is not a part, so a style can't address it.
 *
 * @public
 */
export interface SlotPlacement {
    /**
     * Marks the node as a place for the slot of the key's id.
     */
    readonly slot: true;

    /**
     * The parts shown when the slot has no content (the text of a `label` attribute for a `label` slot), which a style can address.
     */
    readonly parts?: StructureNodes;

    /**
     * When the slot is placed, as {@link ElementPartDefinition.when} is.
     */
    readonly when?: PartWhen | readonly PartWhen[];

    readonly label?: never;
    readonly description?: never;
    readonly interactive?: never;
    readonly indicatesFocus?: never;
    readonly component?: never;
}

/**
 * A node of the structure: a part, or the place of a slot.
 *
 * @public
 */
export type StructureNode = PartDefinition | SlotPlacement;

/**
 * Whether a node of the structure is the place of a slot.
 *
 * @param node - The node
 * @returns Whether it is a {@link SlotPlacement}
 *
 * @public
 */
export function isSlotPlacement(node: StructureNode): node is SlotPlacement {
    return node.slot === true;
}

/**
 * Semantic structure slice of {@link Documentation}: the tree of a component's parts and where its slots are. Self is the component.
 *
 * @remarks
 * Each part id is semantic, as a {@link ContractSlot.id} is: `stepUp` names the capability of stepping the value up, and still fits after a
 * redesign. An anatomic id, such as `upButton`, is tied to one design or one implementation.
 *
 * The structure is self: its own markers, like `interactive` and `indicatesFocus`, are those of self, and its `parts` are the tree below
 * it. Self is always present and is not an instance of another component.
 *
 * Visual and state differentiations authors style against are {@link ContractProperty} ids on the contract slice. Whether a part is present
 * is its {@link ElementPartDefinition.when}, which reads those properties and is not itself a style condition.
 *
 * @public
 */
export interface Structure extends Omit<ElementPartDefinition, "when" | "component" | "slot"> {}

/**
 * A part below self, with where it is.
 *
 * @public
 */
export interface StructurePart {
    /**
     * The id of the part.
     */
    readonly id: string;

    /**
     * The definition of the part.
     */
    readonly part: PartDefinition;

    /**
     * The id of the part it is in, or `undefined` if it is directly in self or in a slot.
     */
    readonly parent?: string;
}

/**
 * A place for a slot below self, with where it is.
 *
 * @public
 */
export interface StructureSlot {
    /**
     * The id of the slot, which is the id of a {@link ContractSlot}.
     */
    readonly id: string;

    /**
     * The place of the slot.
     */
    readonly placement: SlotPlacement;

    /**
     * The id of the part it is in, or `undefined` if it is directly in self or in another slot.
     */
    readonly parent?: string;
}

/**
 * A node below self, as {@link structureNodes} lists it: a part or the place of a slot.
 *
 * @public
 */
export type StructureNodeEntry =
    | ({ readonly kind: "part" } & StructurePart)
    | ({ readonly kind: "slot" } & StructureSlot);

/**
 * Part ids of a {@link Structure}, at every level of its tree, not the ids of its slots.
 *
 * @public
 */
export type StructurePartId<TStructure> = TStructure extends { readonly parts: infer TParts }
    ? {
          [K in keyof TParts & string]: (TParts[K] extends { readonly slot: true } ? never : K) | StructurePartId<TParts[K]>;
      }[keyof TParts & string]
    : never;

/**
 * Part ids of a {@link Structure} that are an instance of another component, at every level of its tree.
 *
 * @remarks
 * These are part ids ({@link StructurePartId} includes them, and a slot id is not one). The component they name defines their selectors and
 * their part names, so a selector map and the generated part names leave them out. See docs/decisions/0033-a-component-part-has-no-selector.md.
 *
 * @public
 */
export type ComponentPartId<TStructure> = TStructure extends { readonly parts: infer TParts }
    ? {
          [K in keyof TParts & string]:
              | (TParts[K] extends { readonly component: { readonly id: string } } ? K : never)
              | ComponentPartId<TParts[K]>;
      }[keyof TParts & string]
    : never;

/**
 * Slot ids of a {@link Structure}, at every level of its tree: the slots that it places.
 *
 * @public
 */
export type StructureSlotId<TStructure> = TStructure extends { readonly parts: infer TParts }
    ? {
          [K in keyof TParts & string]: (TParts[K] extends { readonly slot: true } ? K : never) | StructureSlotId<TParts[K]>;
      }[keyof TParts & string]
    : never;

/**
 * The nodes below self, parts and the places of slots, depth first in the order written.
 *
 * @remarks
 * A slot placement's fallback parts are below it, and their `parent` is the nearest part above.
 *
 * @param structure - The structure
 * @returns Each node, tagged with its kind, with the id of the part it is in
 * @throws An error for an id used by more than one part, or by more than one slot
 *
 * @public
 */
export function structureNodes(structure: Structure): StructureNodeEntry[] {
    const found: StructureNodeEntry[] = [];
    const partIds = new Set<string>();
    const slotIds = new Set<string>();
    const walk = (nodes: StructureNodes | undefined, parent: string | undefined): void => {
        for (const [id, node] of Object.entries(nodes ?? {})) {
            if (isSlotPlacement(node)) {
                if (slotIds.has(id)) {
                    throw new Error(`Structure slot "${id}" is placed more than once; a slot has one place in the structure.`);
                }
                slotIds.add(id);
                found.push({ kind: "slot", id, placement: node, parent });
                walk(node.parts, parent);
            } else {
                if (partIds.has(id)) {
                    throw new Error(`Structure part "${id}" is used more than once; part ids are unique across the structure.`);
                }
                partIds.add(id);
                found.push({ kind: "part", id, part: node, parent });
                walk(node.parts, id);
            }
        }
    };
    walk(structure.parts, undefined);
    return found;
}

/**
 * The parts below self, depth first in the order written.
 *
 * @param structure - The structure
 * @returns Each part with its parent
 * @throws An error for an id used by more than one part
 *
 * @public
 */
export function structureParts(structure: Structure): StructurePart[] {
    return structureNodes(structure).flatMap(node => (node.kind === "part" ? [{ id: node.id, part: node.part, parent: node.parent }] : []));
}

/**
 * The places of slots below self, depth first in the order written.
 *
 * @param structure - The structure
 * @returns Each slot with the part it is in
 * @throws An error for a slot that is placed more than once
 *
 * @public
 */
export function structureSlots(structure: Structure): StructureSlot[] {
    return structureNodes(structure).flatMap(node =>
        node.kind === "slot" ? [{ id: node.id, placement: node.placement, parent: node.parent }] : [],
    );
}

const partWhenOperators = ["boolean", "equals", "nonNull"] as const;

type PartWhenOperator = (typeof partWhenOperators)[number];

function partWhenOperator(subject: string, clause: PartWhen): PartWhenOperator {
    const operators = partWhenOperators.filter(operator => operator in clause);
    if (operators.length !== 1) {
        throw new Error(`Structure ${subject} has a when that is not a boolean, an equality, or a null check.`);
    }
    return operators[0];
}

function partWhenClauses(when: PartWhen | readonly PartWhen[]): readonly PartWhen[] {
    if ("property" in when) {
        return [when];
    }
    return when;
}

/**
 * Whether a {@link ElementPartDefinition.when} holds for the values of its properties.
 *
 * @remarks
 * No `when` holds. Every clause of a list has to hold. A boolean clause holds when the value is that boolean, an equality when the value is
 * that value, and a null check when the value is or isn't null.
 *
 * @param when - The part's `when`, if it has one
 * @param valueOf - The value of a contract property, by its id
 * @returns Whether the part is present
 *
 * @public
 */
export function partWhenHolds(when: PartWhen | readonly PartWhen[] | undefined, valueOf: (propertyId: string) => unknown): boolean {
    if (when === undefined) {
        return true;
    }
    return partWhenClauses(when).every(clause => {
        const value = valueOf(clause.property);
        const operator = partWhenOperator(`part "${clause.property}"`, clause);
        if (operator === "boolean" && "boolean" in clause) {
            return value === clause.boolean;
        }
        if (operator === "equals" && "equals" in clause) {
            return value === clause.equals;
        }
        if (operator === "nonNull" && "nonNull" in clause) {
            return (value !== null && value !== undefined) === clause.nonNull;
        }
        return false;
    });
}

/**
 * Checks every {@link ElementPartDefinition.when} against the contract, including what the contract includes.
 *
 * @param structure - The structure
 * @param contract - The contract, when the documentation has one
 * @throws An error for a clause that isn't a boolean, an equality, or a null check of a contract property those operators can test
 *
 * @public
 */
export function validatePartWhens(structure: Structure, contract?: Contract): void {
    const properties = new Map((contract === undefined ? [] : resolveContract(contract).properties).map(property => [property.id, property]));
    for (const node of structureNodes(structure)) {
        const when = node.kind === "part" ? node.part.when : node.placement.when;
        if (when === undefined) {
            continue;
        }
        const subject = `${node.kind} "${node.id}"`;
        const clauses = partWhenClauses(when);
        if (clauses.length === 0) {
            throw new Error(`Structure ${subject} has an empty when.`);
        }
        for (const clause of clauses) {
            validatePartWhen(subject, clause, properties);
        }
    }
}

/**
 * The slots of the contract that the structure doesn't place, including the slots of what the contract includes.
 *
 * @param structure - The structure
 * @param contract - The contract, when the documentation has one
 * @returns The ids of the slots with no place, in the order of the contract
 *
 * @public
 */
export function unplacedSlots(structure: Structure, contract?: Contract): string[] {
    const placed = new Set(structureSlots(structure).map(({ id }) => id));
    return (contract === undefined ? [] : resolveContract(contract).slots).map(slot => slot.id).filter(id => !placed.has(id));
}

/**
 * Checks that every slot the structure places is a slot of the contract, including the slots of what the contract includes.
 *
 * @remarks
 * Whether every slot of the contract is placed is {@link unplacedSlots}. A structure may leave a slot out until its documentation is
 * complete, but may not place one that the contract doesn't have.
 *
 * @param structure - The structure
 * @param contract - The contract, when the documentation has one
 * @throws An error for a slot placed that the contract doesn't have, or for a slot placed more than once
 *
 * @public
 */
export function validateStructureSlots(structure: Structure, contract?: Contract): void {
    const slots = new Set((contract === undefined ? [] : resolveContract(contract).slots).map(slot => slot.id));
    for (const { id } of structureSlots(structure)) {
        if (!slots.has(id)) {
            throw new Error(`Structure places the slot "${id}", which is not a contract slot.`);
        }
    }
}

function validatePartWhen(subject: string, clause: PartWhen, properties: ReadonlyMap<string, ContractProperty>): void {
    const property = properties.get(clause.property);
    if (property === undefined) {
        throw new Error(`Structure ${subject} is present when "${clause.property}", which is not a contract property.`);
    }
    const operator = partWhenOperator(subject, clause);
    if (operator === "boolean") {
        if (property.kind !== "boolean") {
            throw new Error(`Structure ${subject} tests "${clause.property}" as a boolean, and it is a ${property.kind}.`);
        }
        return;
    }
    if (operator === "nonNull") {
        if (!isNullableProperty(property)) {
            throw new Error(`Structure ${subject} tests whether "${clause.property}" is null, and it always has a value.`);
        }
        return;
    }
    if (property.kind === "enum") {
        const equals = "equals" in clause ? clause.equals : undefined;
        const values = property.enumValues?.map(value => value.id) ?? [];
        if (typeof equals !== "string" || !values.includes(equals)) {
            throw new Error(`Structure ${subject} tests "${clause.property}" equals "${String(equals)}", which is not one of its values.`);
        }
        return;
    }
    if (property.kind === "string" || property.kind === "number") {
        const equals = "equals" in clause ? clause.equals : undefined;
        if (typeof equals !== property.kind) {
            throw new Error(`Structure ${subject} tests "${clause.property}" equals "${String(equals)}", and it is a ${property.kind}.`);
        }
        return;
    }
    throw new Error(`Structure ${subject} tests "${clause.property}" by equality, and it is a ${property.kind}.`);
}

/**
 * Semantic structure section of a documentation record.
 *
 * @public
 */
export type StructureSection<TStructure extends Structure = Structure> = {
    readonly structure?: TStructure;
};
