import { type Contract, contractDefaultText, type ContractProperty, ContractPropertyKind, isOptionalProperty, resolveContract } from "../../contract.js";
import { labelOf } from "../../doc-common.js";
import type { IdentitySection } from "../../identity.js";
import { type Structure, structureParts } from "../../structure.js";

/**
 * Options for {@link generateTypeScriptContractSource}.
 *
 * @public
 */
export interface GenerateTypeScriptContractOptions {
    /**
     * PascalCase prefix for generated symbols (`Button` → `ButtonParts`, `ButtonType`). Defaults from {@link Identity.id}.
     */
    readonly symbolPrefix?: string;

    /**
     * Path comment for the documentation module (shown in the generated file header).
     */
    readonly sourceModule?: string;

    /**
     * Module specifier of the generated contract of each contract that is included (see {@link Contract.include}), by its id, for the
     * `import` of the interface that the generated one extends. Required for each included contract.
     */
    readonly includeModules?: Readonly<Record<string, string>>;

    /**
     * Generate a property for each slot on the interface, for a platform where the content of a slot is a property (React), not a
     * place in a template (a web component). Omitted, the interface has none, and takes no content type.
     */
    readonly slotProperties?: GenerateSlotProperties;

    /**
     * How an {@link ContractProperty.optional} property is written. {@link OptionalPropertyForm.nullable} when omitted: `name: string | null`.
     */
    readonly optionalProperties?: OptionalPropertyForm;
}

/**
 * How an optional contract property is written on the generated interface.
 *
 * @remarks
 * `nullable` is a property that is always present and is `null` when it has no value, as a reflected attribute is (`name: string | null`).
 * `optional` is a property the caller may omit (`name?: string`); a read is `T | undefined`. A required `T | undefined` is the same property
 * with another token, so it is not a separate form.
 *
 * @public
 */
export const OptionalPropertyForm = {
    nullable: "nullable",
    optional: "optional",
} as const;

/** @public */
export type OptionalPropertyForm = (typeof OptionalPropertyForm)[keyof typeof OptionalPropertyForm];

/**
 * How a slot becomes a property of the generated interface. The interface takes the type of a slot's content as `TSlot`, the content type of
 * the platform (`ReactNode` in React), and a slot is optional.
 *
 * @public
 */
export interface GenerateSlotProperties {
    /**
     * The prefix of the property of a slot, followed by the slot id in PascalCase (`slotStart`). `slot` when omitted.
     */
    readonly prefix?: string;

    /**
     * The property of the default slot (`children` in React). The prefix and `Default` (`slotDefault`) when omitted.
     */
    readonly defaultProperty?: string;
}

/**
 * Naming convention for paired documentation and generated TypeScript contract modules.
 *
 * @public
 */
function moduleBasenameToCamelCase(moduleBasename: string): string {
    return moduleBasename.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

export const typeScriptContractConvention = {
    /**
     * Export name for `button.documentation.ts` → `buttonDocumentation`, `text-field.documentation.ts` → `textFieldDocumentation`.
     */
    documentationExportName(moduleBasename: string): string {
        return `${moduleBasenameToCamelCase(moduleBasename)}Documentation`;
    },

    /**
     * Generated file name for `button.documentation.ts` → `button.contract.generated.ts`.
     */
    generatedFileName(moduleBasename: string): string {
        return `${moduleBasename}.contract.generated.ts`;
    },

    /**
     * Module basename from `button.documentation.ts` → `button`.
     */
    moduleBasename(documentationFileName: string): string {
        return documentationFileName.replace(/\.documentation\.(ts|js|mts|mjs)$/, "");
    },
} as const;

function idToSymbolPrefix(id: string): string {
    return id.charAt(0).toUpperCase() + id.slice(1);
}

function escapeTsDoc(text: string): string {
    return text.replace(/\*\//g, "*\\/");
}

function propertyIdToSymbolTail(id: string): string {
    return id.charAt(0).toUpperCase() + id.slice(1);
}

/** The key of a slot in the generated names: its id in camelCase (`step-up-glyph` is `stepUpGlyph`), since the id is the HTML slot name. */
function slotKey(slotId: string): string {
    return moduleBasenameToCamelCase(slotId);
}

/** The property of a slot in the generated interface: the prefix and the id in PascalCase (`slotStart`), or the property of the default slot. */
function slotPropertyName(slotId: string, options: GenerateSlotProperties): string {
    if (slotId === "default" && options.defaultProperty !== undefined) {
        return options.defaultProperty;
    }
    const key = slotKey(slotId);
    return `${options.prefix ?? "slot"}${key.charAt(0).toUpperCase()}${key.slice(1)}`;
}

/** Light-DOM slot `name` for a contract slot id (`default` is the unnamed slot). */
function contractSlotName(slotId: string): string {
    return slotId === "default" ? "" : slotId;
}

/** DOM `part` and class string for a structure part id (`stepUp` is `step-up`), like slot names in {@link contractSlotName}. */
function structurePartName(partId: string): string {
    return partId.replace(/([a-z0-9])([A-Z])/g, (_, lower: string, upper: string) => `${lower}-${upper.toLowerCase()}`);
}

function valuedPropertySymbol(prefix: string, property: ContractProperty): string {
    if (property.id === "type") {
        return `${prefix}Type`;
    }
    return `${prefix}${propertyIdToSymbolTail(property.id)}`;
}

function objectPropertySymbol(prefix: string, property: ContractProperty): string {
    return `${prefix}${propertyIdToSymbolTail(property.id)}`;
}

function optionalForm(form: OptionalPropertyForm | undefined): OptionalPropertyForm {
    const resolved = form ?? OptionalPropertyForm.nullable;
    if (resolved !== OptionalPropertyForm.nullable && resolved !== OptionalPropertyForm.optional) {
        throw new Error(`optionalProperties is "${String(resolved)}". It is "nullable" or "optional".`);
    }
    return resolved;
}

/** The member of an optional property: `name: string | null`, or `name?: string` when the form is `optional`. A `null` default is no value, so that form omits it. */
function propertyMember(prefix: string, property: ContractProperty, form: OptionalPropertyForm): string {
    const typeName = propertyBaseTypeName(prefix, property);
    if (!isOptionalProperty(property)) {
        return `${property.id}: ${typeName};`;
    }
    if (form === OptionalPropertyForm.optional) {
        return `${property.id}?: ${typeName};`;
    }
    return `${property.id}: ${typeName} | null;`;
}

function writesNullDefault(property: ContractProperty, form: OptionalPropertyForm): boolean {
    return property.default === null && form === OptionalPropertyForm.optional;
}

function emitDefaultExpression(prefix: string, property: ContractProperty): string {
    if (property.kind === ContractPropertyKind.enum && typeof property.default === "string") {
        return `${valuedPropertySymbol(prefix, property)}.${property.default}`;
    }
    const text = contractDefaultText(property);
    if (text === undefined) {
        throw new Error(`Contract property "${property.id}" has no default.`);
    }
    return text;
}

function propertyBaseTypeName(prefix: string, property: ContractProperty): string {
    switch (property.kind) {
        case ContractPropertyKind.enum:
            return valuedPropertySymbol(prefix, property);
        case ContractPropertyKind.object:
            return objectPropertySymbol(prefix, property);
        case ContractPropertyKind.boolean:
        case ContractPropertyKind.string:
        case ContractPropertyKind.number:
            return property.kind;
        default: {
            const exhaustive: never = property;
            return exhaustive;
        }
    }
}

type DocumentationForContractGeneration = IdentitySection & {
    readonly structure?: Structure;
    readonly contract: Contract;
};

/**
 * Generates TypeScript source for the contract artifacts of a component: part ids, enumerated properties, a contract interface, and its defaults.
 *
 * @remarks
 * A documentation record without a structure, like an abstract component or an interface that other components include, has no part ids. The
 * generated part names are the parts of the structure except a part that is an instance of another component, which has the part names of
 * that component. A slot is not a part, so it is not named either. A part shown when a slot is empty is still named.
 *
 * Generated sources have no imports, so they can live in any consumer package layout, except for a contract that includes others: its
 * interface extends theirs, and its `Defaults` spread theirs, imported from the modules in
 * {@link GenerateTypeScriptContractOptions.includeModules}. The slots of the generated `Slots` are those of the whole contract, the included
 * ones too. With {@link GenerateTypeScriptContractOptions.slotProperties} the interface has a property for each slot of its own contract, typed by its
 * `TSlot` parameter, the content type of the platform. {@link GenerateTypeScriptContractOptions.optionalProperties} writes a property that may have no
 * value as `T | null` or as a property the caller may omit. `Defaults` is every property's {@link ContractProperty.default}. A binding applies it with `applyContractDefaults` and does not
 * write the value again. A property that has one is documented with `@defaultValue`.
 *
 * Run after documentation changes with `aui generate-contract-typescript` (from `@adaptive-web/adaptive-ui-cli`) or by calling this function directly.
 *
 * @public
 */
export function generateTypeScriptContractSource(
    documentation: DocumentationForContractGeneration,
    options?: GenerateTypeScriptContractOptions,
): string {
    if (documentation.contract === undefined) {
        throw new Error("Documentation must include a contract section.");
    }

    const prefix = options?.symbolPrefix ?? idToSymbolPrefix(documentation.id);
    const form = optionalForm(options?.optionalProperties);
    const source = options?.sourceModule ?? "component documentation";
    const lines: string[] = [
        "/* eslint-disable */",
        `// This file is generated from ${source} by @adaptive-web/adaptive-ui. Do not edit directly.`,
        "",
    ];

    const contract = documentation.contract;
    const includes = contract.include ?? [];
    const subject = labelOf(documentation);

    for (const included of includes) {
        const module = options?.includeModules?.[included.id];
        if (module === undefined) {
            throw new Error(
                `Contract of "${documentation.id}" includes "${included.id}", which has no module in the includeModules option.`,
            );
        }
        const includedPrefix = idToSymbolPrefix(included.id);
        lines.push(`import { ${includedPrefix}Defaults, type ${includedPrefix}Contract } from ${JSON.stringify(module)};`);
    }
    if (includes.length > 0) {
        lines.push("");
    }

    const allParts =
        documentation.structure === undefined
            ? []
            : structureParts(documentation.structure).filter(({ part }) => part.component === undefined);
    if (allParts.length > 0) {
        lines.push(
            "/**",
            ` * Part names of **${subject}**.`,
            " *",
            " * @remarks",
            " * Keys are structure ids; values are kebab-case.",
            " *",
            " * @public",
            " */",
        );
        lines.push(`export const ${prefix}Parts = {`);
        for (let i = 0; i < allParts.length; i++) {
            const { id, part } = allParts[i];
            if (i > 0) {
                lines.push("");
            }
            const doc = escapeTsDoc(part.description ?? part.label ?? id);
            lines.push(`    /** ${doc} */`);
            lines.push(`    ${id}: ${JSON.stringify(structurePartName(id))},`);
        }
        lines.push("} as const;", "");
    }

    const resolved = resolveContract(contract);
    const resolvedProperties = new Map(resolved.properties.map(property => [property.id, property]));
    const { slots } = resolved;
    if (slots.length > 0) {
        lines.push(
            "/**",
            ` * Slot names of **${subject}**.`,
            " *",
            " * @remarks",
            " * Keys are structure ids; values are kebab-case.",
            " *",
            " * @public",
            " */",
        );
        lines.push(`export const ${prefix}Slots = {`);
        for (let i = 0; i < slots.length; i++) {
            const slot = slots[i];
            if (i > 0) {
                lines.push("");
            }
            const slotName = contractSlotName(slot.id);
            const doc = escapeTsDoc(slot.description ?? slot.label ?? slot.id);
            lines.push(`    /** ${doc} */`);
            lines.push(`    ${slotKey(slot.id)}: ${JSON.stringify(slotName)},`);
        }
        lines.push("} as const;", "");
    }

    for (const property of contract.properties) {
        if (property.kind === ContractPropertyKind.enum && property.enumValues?.length) {
            const symbol = valuedPropertySymbol(prefix, property);
            const typeDoc = escapeTsDoc(property.description ?? property.label ?? property.id);
            lines.push("/**", ` * ${typeDoc}`, " *", ` * @public`, " */");
            lines.push(`export const ${symbol} = {`);
            for (let i = 0; i < property.enumValues.length; i++) {
                const value = property.enumValues[i];
                if (i > 0) {
                    lines.push("");
                }
                const valueDoc = escapeTsDoc(value.description ?? value.label ?? value.id);
                lines.push(`    /** ${valueDoc} */`);
                lines.push(`    ${value.id}: "${value.id}",`);
            }
            lines.push("} as const;", "");
            lines.push("/** @public */");
            lines.push(`export type ${symbol} = (typeof ${symbol})[keyof typeof ${symbol}];`, "");
        }

        if (property.kind === ContractPropertyKind.object && property.objectProperties?.length) {
            const symbol = objectPropertySymbol(prefix, property);
            const typeDoc = escapeTsDoc(property.description ?? property.label ?? property.id);
            lines.push("/**", ` * ${typeDoc}`, " *", " * @public", " */");
            lines.push(`export interface ${symbol} {`);
            for (let i = 0; i < property.objectProperties.length; i++) {
                const field = property.objectProperties[i];
                if (i > 0) {
                    lines.push("");
                }
                const fieldDoc = escapeTsDoc(field.description ?? field.label ?? field.id);
                lines.push("    /**", `     * ${fieldDoc}`, "     */");
                lines.push(`    ${field.id}: ${field.kind};`);
            }
            lines.push("}", "");
        }
    }

    const contractName = `${prefix}Contract`;
    lines.push("/**");
    for (const definitionLine of escapeTsDoc(documentation.definition?.trim() || `The contract of ${subject}.`).split("\n")) {
        lines.push(definitionLine.trim() === "" ? " *" : ` * ${definitionLine}`);
    }
    if (documentation.remarks) {
        lines.push(" *", " * @remarks");
        for (const remarkLine of escapeTsDoc(documentation.remarks.trim()).split("\n")) {
            lines.push(remarkLine.trim() === "" ? " *" : ` * ${remarkLine}`);
        }
    }
    lines.push(" *", " * @public", " */");
    // The interface takes the type of a slot's content, which the platform decides (`ReactNode` in React), when it has slot properties.
    const slotProperties = options?.slotProperties;
    const hasSlots = slotProperties !== undefined && slots.length > 0;
    const slotTypeParameter = hasSlots ? "<TSlot = unknown>" : "";
    const extendsClause =
        includes.length > 0
            ? ` extends ${includes
                  .map((included) => `${idToSymbolPrefix(included.id)}Contract${slotProperties !== undefined && resolveContract(included.contract).slots.length > 0 ? "<TSlot>" : ""}`)
                  .join(", ")}`
            : "";
    lines.push(`export interface ${contractName}${slotTypeParameter}${extendsClause} {`);
    for (let i = 0; i < contract.properties.length; i++) {
        const property = contract.properties[i];
        if (i > 0) {
            lines.push("");
        }
        const documented = resolvedProperties.get(property.id) ?? property;
        const propDoc = escapeTsDoc(property.description ?? property.label ?? property.id);
        const defaultText = writesNullDefault(documented, form) ? undefined : contractDefaultText(documented);
        lines.push("    /**", `     * ${propDoc}`);
        if (defaultText !== undefined) {
            lines.push("     *", `     * @defaultValue ${escapeTsDoc(defaultText)}`);
        }
        lines.push("     */");
        lines.push(`    ${propertyMember(prefix, property, form)}`);
    }
    for (let i = 0; slotProperties !== undefined && i < contract.slots.length; i++) {
        const slot = contract.slots[i];
        if (i > 0 || contract.properties.length > 0) {
            lines.push("");
        }
        const slotDoc = escapeTsDoc(slot.description ?? slot.label ?? slot.id);
        lines.push("    /**", `     * ${slotDoc}`, "     */");
        lines.push(`    ${slotPropertyName(slot.id, slotProperties)}?: TSlot;`);
    }
    lines.push("}", "");

    const defaultsName = `${prefix}Defaults`;
    const defaultEntries: string[] = [];
    for (const included of includes) {
        defaultEntries.push(`    ...${idToSymbolPrefix(included.id)}Defaults,`);
    }
    for (const property of contract.properties) {
        if (property.default !== undefined && !writesNullDefault(property, form)) {
            defaultEntries.push(`    ${property.id}: ${emitDefaultExpression(prefix, property)},`);
        }
    }
    lines.push(
        "/**",
        ` * Defaults of **${subject}**. A binding applies one when the author omits the property (\`applyContractDefaults(${defaultsName}, props)\`).`,
        " *",
        " * @public",
        " */",
    );
    if (defaultEntries.length === 0) {
        lines.push(`export const ${defaultsName} = {} as const satisfies Partial<${contractName}>;`, "");
    } else {
        lines.push(`export const ${defaultsName} = {`, ...defaultEntries, `} as const satisfies Partial<${contractName}>;`, "");
    }

    return lines.join("\n");
}
