import { type Contract, type ContractProperty, resolveContract } from "./contract.js";
import type { DocRef } from "./doc-ref.js";

/**
 * One clause of {@link PartDefinition.when}: a boolean, an equality, or a null check on a contract property.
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
 * A stylable or structural part of a component.
 *
 * @public
 */
export interface PartDefinition {
    /**
     * Display label for docs.
     */
    readonly label?: string;

    /**
     * Purpose of the part (Markdown).
     */
    readonly description?: string;

    /**
     * The part does something when the user acts on it (for example handles a click), so it can present as interactive.
     */
    readonly interactive?: boolean;

    /**
     * Focus presents on this part: the focus indicator is drawn here, which may not be the element that takes focus. A component may have more
     * than one (a stepper's up and down), each indicating at different times.
     */
    readonly indicatesFocus?: boolean;

    /**
     * The parts inside this one, keyed by stable camelCase id (the key is the id; entries do not repeat it).
     *
     * @remarks
     * Ids are unique across the whole structure. The nesting says what is inside what, for instance an interactive part inside an interactive
     * context.
     *
     * An id is semantic, as a {@link ContractSlot.id} is. `stepUp` is the capability of stepping the value up, and `control` is the part a
     * person edits; either still fits after a redesign. In contrast, avoid anatomic names such as `upButton`, which are tied to one design
     * or one implementation.
     */
    readonly parts?: Record<string, PartDefinition>;

    /**
     * The part is an instance of another component (a button inside a carousel), which has its own documentation and structure.
     */
    readonly component?: DocRef;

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
}

/**
 * Semantic structure slice of {@link Documentation}: the tree of a component's parts, whose root is the component's context.
 *
 * @remarks
 * Each part id is semantic, as a {@link ContractSlot.id} is: `stepUp` names the capability of stepping the value up, and still fits after a
 * redesign. An anatomic id, such as `upButton`, is tied to one design or one implementation.
 *
 * The structure is the context part itself: its own markers, like `interactive` and `indicatesFocus`, are those of
 * the context, and its `parts` are the tree below it.
 *
 * Visual and state differentiations authors style against are {@link ContractProperty} ids on the contract slice. Whether a part is present
 * is its {@link PartDefinition.when}, which reads those properties and is not itself a style condition.
 *
 * @public
 */
export interface Structure extends PartDefinition {}

/**
 * A part below the context of a structure, with where it is.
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
     * The id of the part it is in, or `undefined` if it is directly in the context.
     */
    readonly parent?: string;
}

/**
 * Part ids of a {@link Structure}, at every level of its tree.
 *
 * @public
 */
export type StructurePartId<TStructure> = TStructure extends { readonly parts: infer TParts }
    ? { [K in keyof TParts & string]: K | StructurePartId<TParts[K]> }[keyof TParts & string]
    : never;

/**
 * The parts below the context of a structure, depth first in the order written.
 *
 * @param structure - The structure
 * @returns Each part with its parent
 * @throws An error for an id used by more than one part
 *
 * @public
 */
export function structureParts(structure: Structure): StructurePart[] {
    const found: StructurePart[] = [];
    const ids = new Set<string>();
    const walk = (parts: Record<string, PartDefinition> | undefined, parent: string | undefined): void => {
        for (const [id, part] of Object.entries(parts ?? {})) {
            if (ids.has(id)) {
                throw new Error(`Structure part "${id}" is used more than once; part ids are unique across the structure.`);
            }
            ids.add(id);
            found.push({ id, part, parent });
            walk(part.parts, id);
        }
    };
    walk(structure.parts, undefined);
    return found;
}

const partWhenOperators = ["boolean", "equals", "nonNull"] as const;

type PartWhenOperator = (typeof partWhenOperators)[number];

function partWhenOperator(partId: string, clause: PartWhen): PartWhenOperator {
    const operators = partWhenOperators.filter(operator => operator in clause);
    if (operators.length !== 1) {
        throw new Error(`Structure part "${partId}" has a when that is not a boolean, an equality, or a null check.`);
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
 * Whether a {@link PartDefinition.when} holds for the values of its properties.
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
        const operator = partWhenOperator(clause.property, clause);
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
 * Checks every {@link PartDefinition.when} against the contract, including what the contract includes.
 *
 * @param structure - The structure
 * @param contract - The contract, when the documentation has one
 * @throws An error for a clause that isn't a boolean, an equality, or a null check of a contract property those operators can test
 *
 * @public
 */
export function validatePartWhens(structure: Structure, contract?: Contract): void {
    const properties = new Map((contract === undefined ? [] : resolveContract(contract).properties).map(property => [property.id, property]));
    const check = (partId: string, part: PartDefinition): void => {
        if (part.when === undefined) {
            return;
        }
        const clauses = partWhenClauses(part.when);
        if (clauses.length === 0) {
            throw new Error(`Structure part "${partId}" has an empty when.`);
        }
        for (const clause of clauses) {
            validatePartWhen(partId, clause, properties);
        }
    };
    check("context", structure);
    for (const { id, part } of structureParts(structure)) {
        check(id, part);
    }
}

function validatePartWhen(partId: string, clause: PartWhen, properties: ReadonlyMap<string, ContractProperty>): void {
    const property = properties.get(clause.property);
    if (property === undefined) {
        throw new Error(`Structure part "${partId}" is present when "${clause.property}", which is not a contract property.`);
    }
    const operator = partWhenOperator(partId, clause);
    if (operator === "boolean") {
        if (property.kind !== "boolean") {
            throw new Error(`Structure part "${partId}" tests "${clause.property}" as a boolean, and it is a ${property.kind}.`);
        }
        return;
    }
    if (operator === "nonNull") {
        if (property.nullable !== true) {
            throw new Error(`Structure part "${partId}" tests whether "${clause.property}" is null, and it always has a value.`);
        }
        return;
    }
    if (property.kind === "enum") {
        const equals = "equals" in clause ? clause.equals : undefined;
        const values = property.enumValues?.map(value => value.id) ?? [];
        if (typeof equals !== "string" || !values.includes(equals)) {
            throw new Error(`Structure part "${partId}" tests "${clause.property}" equals "${String(equals)}", which is not one of its values.`);
        }
        return;
    }
    if (property.kind === "string" || property.kind === "number") {
        const equals = "equals" in clause ? clause.equals : undefined;
        if (typeof equals !== property.kind) {
            throw new Error(`Structure part "${partId}" tests "${clause.property}" equals "${String(equals)}", and it is a ${property.kind}.`);
        }
        return;
    }
    throw new Error(`Structure part "${partId}" tests "${clause.property}" by equality, and it is a ${property.kind}.`);
}

/**
 * Semantic structure section of a documentation record.
 *
 * @public
 */
export type StructureSection<TStructure extends Structure = Structure> = {
    readonly structure?: TStructure;
};
