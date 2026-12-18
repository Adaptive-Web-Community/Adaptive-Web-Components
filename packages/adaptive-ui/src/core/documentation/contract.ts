/**
 * Product-facing contract: author-facing properties and content slots.
 *
 * @remarks
 * Document every slot the reference implementation exposes, including the default (unnamed) slot.
 * {@link Structure} parts are style hooks and its slot placements say where the content goes; neither replaces slot documentation.
 *
 * Property and slot ids are semantic: each names its role. See {@link ContractProperty.id} and {@link ContractSlot.id}.
 *
 * The boolean and enumerated properties are also the condition ids (see {@link ContractProperty.asCondition}). There is no separate
 * `conditions` map on {@link Structure}.
 *
 * @public
 */
export interface Contract {
    /**
     * Contracts shared with other components (a text field, a text area, and a search are each a text input), whose properties and slots
     * this one has too.
     *
     * @remarks
     * Included by value, so the literal ids stay. A property or slot of the same id here overrides the
     * included one, to describe it for this component: it may change the label and the description, and nothing of its type or its
     * {@link ContractProperty.default} (see {@link resolveContract}). Use {@link resolveContract} for the whole contract.
     */
    readonly include?: readonly ContractInclude[];

    /**
     * Properties, attributes, and states as consuming teams should understand them, in addition to the included ones.
     */
    readonly properties: readonly ContractProperty[];

    /**
     * Content slots (default and named), in addition to the included ones. Use an empty array only when the host has no slotted content API.
     */
    readonly slots: readonly ContractSlot[];
}

/**
 * A contract shared by components, as {@link Contract.include} takes it: a documentation record with a contract, like the one of an abstract
 * component or an interface, which may have no structure of its own.
 *
 * @public
 */
export interface ContractInclude {
    /**
     * Id of the documented interface (`textInput`), which names its generated contract (`TextInputContract`).
     */
    readonly id: string;

    /**
     * The contract that is shared.
     */
    readonly contract: Contract;
}

/**
 * The properties of a {@link Contract} and of everything it includes, by type, with the literal ids that {@link defineDocumentation} keeps.
 *
 * @public
 */
export type ContractProperties<TContract extends Contract> =
    | TContract["properties"][number]
    | (TContract extends { readonly include: readonly (infer TInclude)[] }
          ? TInclude extends { readonly contract: infer TIncluded extends Contract }
              ? ContractProperties<TIncluded>
              : never
          : never);

type ConditionProperty<TProperty> = TProperty extends { readonly kind: "boolean" | "enum" }
    ? TProperty extends { readonly asCondition: false } ? never : TProperty
    : never;

/**
 * The properties of a {@link Contract} and of everything it includes that are conditions (see {@link ContractProperty.asCondition}).
 *
 * @public
 */
export type ContractConditionProperties<TContract extends Contract> = ConditionProperty<ContractProperties<TContract>>;

/**
 * The properties of everything a {@link Contract} includes, and not its own.
 *
 * @public
 */
export type ContractIncludedProperties<TContract extends Contract> = TContract extends { readonly include: readonly (infer TInclude)[] }
    ? TInclude extends { readonly contract: infer TIncluded extends Contract }
        ? ContractProperties<TIncluded>
        : never
    : never;

/**
 * The conditions of a {@link Contract} that it adds: those of {@link ContractConditionProperties} that no included contract has.
 *
 * @remarks
 * A property of the same id as an included one describes it for this component and adds no condition, so it is not here.
 *
 * @public
 */
export type ContractOwnConditionProperties<TContract extends Contract> = ConditionProperty<
    Exclude<ContractProperties<TContract>, { readonly id: ContractIncludedProperties<TContract>["id"] }>
>;

/**
 * Whether a property is a condition: it is a boolean or enumerated property, and not `asCondition: false`.
 *
 * @param property - The contract property
 * @returns Whether the property is a condition
 *
 * @public
 */
export function isConditionProperty(property: ContractProperty): boolean {
    switch (property.kind) {
        case ContractPropertyKind.boolean:
        case ContractPropertyKind.enum:
            return property.asCondition !== false;
        case ContractPropertyKind.string:
        case ContractPropertyKind.number:
        case ContractPropertyKind.object:
            return false;
        default: {
            const exhaustive: never = property;
            return exhaustive;
        }
    }
}

/**
 * Whether a property may have no value (see {@link StringContractProperty.optional}). A boolean never may: unset is `false`.
 *
 * @param property - The contract property
 * @returns Whether the property may have no value
 *
 * @public
 */
export function isOptionalProperty(property: ContractProperty): boolean {
    switch (property.kind) {
        case ContractPropertyKind.boolean:
            return false;
        case ContractPropertyKind.string:
        case ContractPropertyKind.number:
        case ContractPropertyKind.enum:
        case ContractPropertyKind.object:
            return property.optional === true;
        default: {
            const exhaustive: never = property;
            return exhaustive;
        }
    }
}

/**
 * A {@link Contract} with what it includes merged in: the properties and slots that the component has.
 *
 * @public
 */
export type ResolvedContract = Pick<Contract, "properties" | "slots">;

/**
 * Merges what a {@link Contract} includes with its own properties and slots.
 *
 * @remarks
 * What is included comes first, in the order of `include`, then the contract's own. A property or slot of an id that was included takes its
 * place and its text (`label`, `description`), and may not change what it is: the same kind, whether it is optional, `asCondition`, and
 * {@link ContractProperty.default}, so the component can't diverge from the interface that it includes. An override that omits the default
 * keeps the included one.
 *
 * @param contract - The contract, with or without `include`
 * @returns The properties and slots of the whole contract
 * @throws If an own property overrides an included one with another kind, whether it is optional, `asCondition`, or default, or a default is not a value of its property
 *
 * @public
 */
export function resolveContract(contract: Contract): ResolvedContract {
    const properties = new Map<string, ContractProperty>();
    const slots = new Map<string, ContractSlot>();

    const add = (source: Contract): void => {
        for (const included of source.include ?? []) {
            add(included.contract);
        }
        for (const property of source.properties) {
            validatePropertyDefault(property);
            const base = properties.get(property.id);
            if (
                base !== undefined &&
                (base.kind !== property.kind ||
                    isOptionalProperty(base) !== isOptionalProperty(property) ||
                    isConditionProperty(base) !== isConditionProperty(property) ||
                    (property.default !== undefined && base.default !== undefined && !sameDefault(property.default, base.default)))
            ) {
                throw new Error(
                    `Contract property "${property.id}" overrides the included one with another kind, whether it is optional, asCondition, or default; it may change only its text.`,
                );
            }
            properties.set(property.id, propertyWithIncludedDefault(property, base));
        }
        for (const slot of source.slots) {
            slots.set(slot.id, slot);
        }
    };
    add(contract);

    return { properties: [...properties.values()], slots: [...slots.values()] };
}

/**
 * Product-facing contract section of a documentation record.
 *
 * @public
 */
export type ContractSection<TContract extends Contract = Contract> = {
    readonly contract?: TContract;
};

/**
 * Documented scalar and structured types for {@link ContractProperty}.
 *
 * @public
 */
export const ContractPropertyKind = {
    boolean: "boolean",
    string: "string",
    number: "number",
    enum: "enum",
    object: "object",
} as const;

/** @public */
export type ContractPropertyKind = (typeof ContractPropertyKind)[keyof typeof ContractPropertyKind];

/**
 * Scalar kinds allowed on fields of an object-typed {@link ContractProperty}.
 *
 * @public
 */
export type ContractObjectFieldKind = Exclude<ContractPropertyKind, "enum" | "object">;

/**
 * One field on an object-typed contract property.
 *
 * @public
 */
export interface ContractObjectField {
    /**
     * Stable camelCase field id, named as a {@link ContractProperty.id} is.
     */
    readonly id: string;

    /**
     * Documented type of the field.
     */
    readonly kind: ContractObjectFieldKind;

    /**
     * Display label for docs tables. {@link defineDocumentation} writes the one made from the id when this is omitted.
     */
    readonly label?: string;

    /**
     * Field semantics (Markdown).
     */
    readonly description?: string;
}

/**
 * Fields shared by every {@link ContractProperty}.
 *
 * @public
 */
export interface ContractPropertyBase {
    /**
     * Stable camelCase id.
     *
     * @remarks
     * An id is semantic. It names a role or capability, so it still fits after a redesign and on another platform. `readOnly` is the state of
     * refusing edits, and `orientation` is how the content is arranged; either still fits when the look changes. In contrast, avoid anatomic
     * names such as `greyed`, `leftAligned`, and `rounded`, which are tied to one look or one side of a layout.
     */
    readonly id: string;

    /**
     * Consumer-facing name for tables and Storybook. {@link defineDocumentation} writes the one made from the id when this is omitted.
     */
    readonly label?: string;

    /**
     * Semantics of the property or state (Markdown).
     */
    readonly description?: string;
}

/**
 * A boolean contract property. It is `false` when it isn't set, so it has no {@link StringContractProperty.optional}.
 *
 * @public
 */
export interface BooleanContractProperty extends ContractPropertyBase {
    /**
     * Documented type of the property.
     */
    readonly kind: typeof ContractPropertyKind.boolean;

    /**
     * `false` when the property declines the role of a condition (see {@link EnumContractProperty.asCondition}).
     */
    readonly asCondition?: false;

    /**
     * The value the property has when the author omits it. A binding applies this (see {@link applyContractDefaults}); it is not written again
     * on the component.
     *
     * @remarks
     * This is the property's own value (`disabled` is `false`). It is not `defaultChecked` or `defaultValue`, which is how an element
     * initializes the value the user changes and restores it on reset (see decision 0022).
     */
    readonly default?: boolean;
}

/**
 * A string contract property.
 *
 * @public
 */
export interface StringContractProperty extends ContractPropertyBase {
    /**
     * Documented type of the property.
     */
    readonly kind: typeof ContractPropertyKind.string;

    /**
     * Whether the property may have no value.
     *
     * @remarks
     * A boolean is not optional: unset is `false`. The TypeScript generator writes this as `T | null` or as a property the caller may omit
     * (`name?: string`). See {@link OptionalPropertyForm}.
     */
    readonly optional?: boolean;

    /**
     * The value the property has when the author omits it, as {@link BooleanContractProperty.default} is. `null` only when
     * {@link StringContractProperty.optional} is set.
     */
    readonly default?: string | null;
}

/**
 * A number contract property.
 *
 * @public
 */
export interface NumberContractProperty extends ContractPropertyBase {
    /**
     * Documented type of the property.
     */
    readonly kind: typeof ContractPropertyKind.number;

    /**
     * Whether the property may have no value, as {@link StringContractProperty.optional} is.
     */
    readonly optional?: boolean;

    /**
     * The value the property has when the author omits it, as {@link BooleanContractProperty.default} is. `null` only when
     * {@link NumberContractProperty.optional} is set.
     */
    readonly default?: number | null;
}

/**
 * An enumerated contract property.
 *
 * @public
 */
export interface EnumContractProperty extends ContractPropertyBase {
    /**
     * Documented type of the property.
     */
    readonly kind: typeof ContractPropertyKind.enum;

    /**
     * `false` when the property declines the role of a condition.
     *
     * @remarks
     * A boolean or an enumerated property is a condition: a state the component presents and styles key on, so its values are a known set.
     * A string or a number property is never one. `asCondition: false` is a boolean or an enumerated property that only configures behavior.
     */
    readonly asCondition?: false;

    /**
     * Whether the property may have no value, as {@link StringContractProperty.optional} is.
     */
    readonly optional?: boolean;

    /**
     * Allowed values.
     */
    readonly enumValues?: readonly ContractEnumValue[];

    /**
     * The value the property has when the author omits it: the id of one of {@link EnumContractProperty.enumValues}, or `null` when
     * {@link EnumContractProperty.optional} is set. See {@link BooleanContractProperty.default}.
     */
    readonly default?: string | null;
}

/**
 * A default for an {@link ObjectContractProperty}: one value per field, of that field's kind.
 *
 * @public
 */
export type ContractObjectDefault = { readonly [field: string]: boolean | string | number };

/**
 * An object contract property.
 *
 * @public
 */
export interface ObjectContractProperty extends ContractPropertyBase {
    /**
     * Documented type of the property.
     */
    readonly kind: typeof ContractPropertyKind.object;

    /**
     * Whether the property may have no value, as {@link StringContractProperty.optional} is.
     */
    readonly optional?: boolean;

    /**
     * Field definitions.
     */
    readonly objectProperties?: readonly ContractObjectField[];

    /**
     * The value the property has when the author omits it, as {@link BooleanContractProperty.default} is. `null` only when
     * {@link ObjectContractProperty.optional} is set. Each field of {@link ObjectContractProperty.objectProperties} has its value.
     */
    readonly default?: ContractObjectDefault | null;
}

/**
 * One author-facing property, attribute, or state on the component contract. The `kind` says which property it is, and the default is a value
 * of that kind.
 *
 * @public
 */
export type ContractProperty =
    | BooleanContractProperty
    | StringContractProperty
    | NumberContractProperty
    | EnumContractProperty
    | ObjectContractProperty;

/**
 * One allowed or documented value for an enum {@link ContractProperty}.
 *
 * @public
 */
export interface ContractEnumValue {
    /**
     * Stable value id, named as a {@link ContractProperty.id} is.
     *
     * @remarks
     * An id is semantic. `primary` is the choice an author makes, and it still fits when that choice is drawn another way. In contrast, avoid
     * an anatomic name such as `blue`, which is tied to one look.
     */
    readonly id: string;

    /**
     * Display label for the value. {@link defineDocumentation} writes the one made from the id when this is omitted.
     */
    readonly label?: string;

    /**
     * When to use this value (Markdown).
     */
    readonly description?: string;
}

/**
 * One content slot on the component contract.
 *
 * @public
 */
export interface ContractSlot {
    /**
     * Stable slot id: `default` for the primary unnamed slot; otherwise the slot name (for example `start`, `end`).
     *
     * @remarks
     * An id is semantic. It names the role of the content, so it still fits after a redesign and on another platform. A text field's `start`
     * and `end` are the content before and after the value, in reading order; they still fit when that content is text instead of an icon,
     * and when the line runs the other way. In contrast, avoid anatomic names such as `left`, `right`, and `startIcon`, which are tied to one
     * side of a layout or one kind of content.
     */
    readonly id: string;

    /**
     * Display label for docs tables. {@link defineDocumentation} writes the one made from the id when this is omitted.
     */
    readonly label?: string;

    /**
     * What authors should place in this slot (Markdown).
     */
    readonly description?: string;
}

/**
 * A generated contract as a binding receives it. A property that has a {@link ContractProperty.default} may be omitted.
 *
 * @remarks
 * The generated `Defaults` const holds those values (`ButtonDefaults`). {@link applyContractDefaults} applies them, so the component uses the
 * value the interface documents. Omitting a property is `undefined`, which is not a value the property has. `null` is, when the property is
 * optional and written as `T | null`.
 *
 * @public
 */
export type WithContractDefaults<TContract, TDefaults extends Partial<TContract>> = Omit<TContract, keyof TDefaults> &
    Partial<Pick<TContract, Extract<keyof TDefaults, keyof TContract>>>;

/**
 * The text of a {@link ContractProperty.default}, as the generated interface and the Markdown write it.
 *
 * @param property - The contract property
 * @returns The default, or `undefined` when the property has none
 *
 * @public
 */
export function contractDefaultText(property: ContractProperty): string | undefined {
    if (property.default === undefined) {
        return undefined;
    }
    switch (property.kind) {
        case ContractPropertyKind.enum:
            return property.default === null ? "null" : property.default;
        case ContractPropertyKind.object: {
            if (property.default === null) {
                return "null";
            }
            const value = property.default;
            const fields = (property.objectProperties ?? []).map(field => `${field.id}: ${JSON.stringify(value[field.id])}`);
            return `{ ${fields.join(", ")} }`;
        }
        case ContractPropertyKind.boolean:
        case ContractPropertyKind.string:
        case ContractPropertyKind.number:
            return JSON.stringify(property.default);
        default: {
            const exhaustive: never = property;
            return exhaustive;
        }
    }
}

/**
 * Applies a contract's defaults to the properties a binding received, and returns the contract.
 *
 * @remarks
 * A property left out, or passed as `undefined`, gets its default. Any other value, including `null`, is the one the author set. Pass the
 * generated `Defaults` (`applyContractDefaults(ButtonDefaults, props)`), so the component does not write the value again.
 *
 * @param defaults - The generated defaults (`ButtonDefaults`)
 * @param props - The properties the binding received
 * @returns The contract, with a value for each property
 *
 * @public
 */
export function applyContractDefaults<TContract extends object, TDefaults extends Partial<TContract>>(
    defaults: TDefaults,
    props: WithContractDefaults<TContract, TDefaults>,
): TContract {
    const merged: Record<string, unknown> = { ...defaults, ...props };
    for (const key of Object.keys(defaults)) {
        if (merged[key] === undefined) {
            merged[key] = defaultsRecord(defaults)[key];
        }
    }
    return merged as TContract;
}

function defaultsRecord(defaults: object): Record<string, unknown> {
    return defaults as Record<string, unknown>;
}

function propertyWithIncludedDefault(property: ContractProperty, base: ContractProperty | undefined): ContractProperty {
    if (base === undefined || base.default === undefined || property.default !== undefined) {
        return property;
    }
    switch (property.kind) {
        case ContractPropertyKind.boolean:
            return base.kind === ContractPropertyKind.boolean ? { ...property, default: base.default } : property;
        case ContractPropertyKind.string:
            return base.kind === ContractPropertyKind.string ? { ...property, default: base.default } : property;
        case ContractPropertyKind.number:
            return base.kind === ContractPropertyKind.number ? { ...property, default: base.default } : property;
        case ContractPropertyKind.enum:
            return base.kind === ContractPropertyKind.enum ? { ...property, default: base.default } : property;
        case ContractPropertyKind.object:
            return base.kind === ContractPropertyKind.object ? { ...property, default: base.default } : property;
        default: {
            const exhaustive: never = property;
            return exhaustive;
        }
    }
}

function sameDefault(
    left: Exclude<ContractProperty["default"], undefined>,
    right: Exclude<ContractProperty["default"], undefined>,
): boolean {
    if (left === right) {
        return true;
    }
    if (typeof left !== "object" || typeof right !== "object" || left === null || right === null) {
        return false;
    }
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    return leftKeys.length === rightKeys.length && leftKeys.every(key => left[key] === right[key]);
}

function validatePropertyDefault(property: ContractProperty): void {
    if (property.default === undefined) {
        return;
    }
    switch (property.kind) {
        case ContractPropertyKind.boolean:
            if (typeof property.default !== "boolean") {
                throw defaultKindError(property.id, property.default, "boolean");
            }
            return;
        case ContractPropertyKind.string:
        case ContractPropertyKind.number:
            validateScalarDefault(property);
            return;
        case ContractPropertyKind.enum:
            validateEnumDefault(property);
            return;
        case ContractPropertyKind.object:
            validateObjectDefault(property);
            return;
        default: {
            const exhaustive: never = property;
            throw new Error(exhaustive);
        }
    }
}

function defaultKindError(id: string, value: unknown, kind: string): Error {
    return new Error(`Contract property "${id}" has a default of ${JSON.stringify(value)}, and it is a ${kind}.`);
}

function validateScalarDefault(property: StringContractProperty | NumberContractProperty): void {
    if (property.default === null) {
        if (property.optional !== true) {
            throw new Error(`Contract property "${property.id}" defaults to null, and it always has a value.`);
        }
        return;
    }
    if (typeof property.default !== property.kind) {
        throw defaultKindError(property.id, property.default, property.kind);
    }
}

function validateEnumDefault(property: EnumContractProperty): void {
    if (property.default === null) {
        if (property.optional !== true) {
            throw new Error(`Contract property "${property.id}" defaults to null, and it always has a value.`);
        }
        return;
    }
    const values = new Set((property.enumValues ?? []).map(value => value.id));
    if (property.default === undefined || !values.has(property.default)) {
        throw new Error(`Contract property "${property.id}" defaults to "${String(property.default)}", which is not one of its values.`);
    }
}

function validateObjectDefault(property: ObjectContractProperty): void {
    if (property.default === null) {
        if (property.optional !== true) {
            throw new Error(`Contract property "${property.id}" defaults to null, and it always has a value.`);
        }
        return;
    }
    const value = property.default;
    if (value === undefined || typeof value !== "object" || Array.isArray(value)) {
        throw defaultKindError(property.id, value, "object");
    }
    const fields = property.objectProperties ?? [];
    if (fields.length === 0) {
        throw new Error(`Contract property "${property.id}" has a default and no fields.`);
    }
    for (const field of fields) {
        if (!Object.prototype.hasOwnProperty.call(value, field.id)) {
            throw new Error(`Contract property "${property.id}" defaults without "${field.id}".`);
        }
        const fieldValue = value[field.id];
        if (typeof fieldValue !== field.kind) {
            throw new Error(
                `Contract property "${property.id}" field "${field.id}" has a default of ${JSON.stringify(fieldValue)}, and it is a ${field.kind}.`,
            );
        }
    }
    for (const key of Object.keys(value)) {
        if (!fields.some(field => field.id === key)) {
            throw new Error(`Contract property "${property.id}" defaults with "${key}", which is not one of its fields.`);
        }
    }
}
