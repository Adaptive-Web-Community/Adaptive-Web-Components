import type { AccessibilitySection } from "./accessibility.js";
import type { CapabilitiesSection } from "./capabilities.js";
import type { ChangelogSection } from "./changelog.js";
import { type Contract, ContractPropertyKind, type ContractSection, resolveContract } from "./contract.js";
import type { DisambiguationSection } from "./disambiguation.js";
import { labelFromId } from "./doc-common.js";
import type { GovernanceSection } from "./governance.js";
import type { IdentitySection } from "./identity.js";
import type { KnownIssuesSection } from "./known-issues.js";
import {
    type Structure,
    type StructureNodes,
    structureNodes,
    type StructureSection,
    validatePartWhens,
    validateStructureSlots,
} from "./structure.js";
import type { UsageSection } from "./usage.js";

/**
 * Adaptive Web reference documentation profile: required {@link IdentitySection} and optional first-party sections.
 *
 * @remarks
 * Each section type accepts a generic for extended slice values; defaults are the reference shapes. Consumers may define
 * their own intersections of section types. APIs constrain inputs with minimum reference types they need, not this full profile.
 *
 * @public
 */
export type Documentation =
    IdentitySection &
    GovernanceSection &
    DisambiguationSection &
    StructureSection &
    ContractSection &
    AccessibilitySection &
    CapabilitiesSection &
    UsageSection &
    KnownIssuesSection &
    ChangelogSection;

/** The label an author wrote, or `string` when it is made from the id. */
type ResolvedLabel<T> = "label" extends keyof T ? (T["label"] extends string ? T["label"] : string) : string;

type WithLabel<T> = T & { readonly label: ResolvedLabel<T> };

type WithLabeledList<T> = { [K in keyof T]: T[K] extends { readonly id: string } ? WithLabel<T[K]> : T[K] };

type WithLabeledProperty<T> = T extends { readonly id: string }
    ? WithLabel<T> &
          (T extends { readonly enumValues: infer TValues extends readonly unknown[] } ? { readonly enumValues: WithLabeledList<TValues> } : unknown) &
          (T extends { readonly objectProperties: infer TFields extends readonly unknown[] } ? { readonly objectProperties: WithLabeledList<TFields> } : unknown)
    : T;

type WithLabeledContract<T> = T extends Contract
    ? Omit<T, "properties" | "slots" | "include"> & {
          readonly properties: WithLabeledList<T["properties"]> extends infer TProperties
              ? { [K in keyof TProperties]: WithLabeledProperty<TProperties[K]> }
              : never;
          readonly slots: WithLabeledList<T["slots"]>;
      } & (T extends { readonly include: infer TInclude extends readonly unknown[] } ? { readonly include: WithLabeledIncludes<TInclude> } : unknown)
    : T;

type WithLabeledIncludes<T> = {
    [K in keyof T]: T[K] extends { readonly contract: infer TContract extends Contract }
        ? Omit<T[K], "contract"> & { readonly contract: WithLabeledContract<TContract> }
        : T[K];
};

type WithLabeledNode<T> = T extends { readonly slot: true }
    ? T extends { readonly parts: infer TParts extends StructureNodes }
        ? Omit<T, "parts"> & { readonly parts: { [K in keyof TParts]: WithLabeledNode<TParts[K]> } }
        : T
    : T extends { readonly parts: infer TParts extends StructureNodes }
      ? WithLabel<Omit<T, "parts">> & { readonly parts: { [K in keyof TParts]: WithLabeledNode<TParts[K]> } }
      : WithLabel<T>;

type WithLabeledStructure<T> = T extends { readonly parts: infer TParts extends StructureNodes }
    ? Omit<T, "parts"> & { readonly parts: { [K in keyof TParts]: WithLabeledNode<TParts[K]> } }
    : T;

type WithLabeledSections<T> = (T extends { readonly contract: infer TContract extends Contract }
    ? Omit<T, "contract"> & { readonly contract: WithLabeledContract<TContract> }
    : T) extends infer TWithContract
    ? (TWithContract extends { readonly structure: infer TStructure extends Structure }
          ? Omit<TWithContract, "structure"> & { readonly structure: WithLabeledStructure<TStructure> }
          : TWithContract) extends infer TWithStructure
        ? TWithStructure extends { readonly disambiguation: infer TEntries extends readonly unknown[] }
            ? Omit<TWithStructure, "disambiguation"> & { readonly disambiguation: WithLabeledList<TEntries> }
            : TWithStructure
        : never
    : never;

/**
 * A {@link Documentation} record after {@link defineDocumentation}. Each omitted label is the one made from its id, held on `label`.
 *
 * @public
 */
export type DefinedDocumentation<T> = WithLabel<WithLabeledSections<T>>;

function assignLabelFrom(id: string, item: { label?: string }): void {
    if (item.label === undefined) {
        item.label = labelFromId(id);
    }
}

function assignLabel(item: { id: string; label?: string }): void {
    assignLabelFrom(item.id, item);
}

function assignContractLabels(contract: Contract): void {
    for (const included of contract.include ?? []) {
        assignContractLabels(included.contract);
    }
    for (const property of contract.properties) {
        assignLabel(property);
        if (property.kind === ContractPropertyKind.enum) {
            for (const value of property.enumValues ?? []) {
                assignLabel(value);
            }
        } else if (property.kind === ContractPropertyKind.object) {
            for (const field of property.objectProperties ?? []) {
                assignLabel(field);
            }
        }
    }
    for (const slot of contract.slots) {
        assignLabel(slot);
    }
}

function assignStructureLabels(structure: Structure): void {
    for (const node of structureNodes(structure)) {
        if (node.kind === "part") {
            assignLabelFrom(node.id, node.part);
        }
    }
}

/**
 * Defines a documentation record, keeping the literal ids and kinds.
 *
 * @remarks
 * A plain annotation or `satisfies` widens the `id` of a contract property to `string`. The literals are kept here, so parts and conditions
 * can be checked against this record. A part's {@link ElementPartDefinition.when} is checked against the contract, and a slot the structure places is checked to be a slot of the contract.
 *
 * An omitted `label` is written from its id (`textField` is `Text Field`), on the record and on each property, slot, enum value, object field,
 * part, and disambiguation entry. The property then holds that label. An author sets `label` to override it.
 *
 * @param documentation - The documentation record
 * @returns The same record, with its literal types and its labels
 * @throws If a part is present when a property the contract doesn't have, or by an operator that property can't be tested with, or if the
 * structure places a slot that the contract doesn't have, or a property's default is not a value of that property, or an override changes an included default
 *
 * @public
 */
export function defineDocumentation<const T extends Documentation>(documentation: T): DefinedDocumentation<T> {
    if (documentation.contract !== undefined) {
        resolveContract(documentation.contract);
    }
    if (documentation.structure !== undefined) {
        validatePartWhens(documentation.structure, documentation.contract);
        validateStructureSlots(documentation.structure, documentation.contract);
    }
    assignLabel(documentation);
    for (const entry of documentation.disambiguation ?? []) {
        assignLabel(entry);
    }
    if (documentation.contract !== undefined) {
        assignContractLabels(documentation.contract);
    }
    if (documentation.structure !== undefined) {
        assignStructureLabels(documentation.structure);
    }
    return documentation as DefinedDocumentation<T>;
}
