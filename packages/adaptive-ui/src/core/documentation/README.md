# Documentation

`Documentation` is the reference profile: identity, and each first-party section optional. A consumer's profile is an intersection of those section types. One section can take an extended slice, and the intersection can add a section of its own. `defineDocumentation` accepts the profile when it extends `Documentation`.

Pass the record to a function constrained to that profile. The object is checked against the profile, so a field you added is part of the type. `defineDocumentation` keeps it. It also writes a `label` from the id on the record and on each property, slot, enum value, object field, part, and disambiguation entry (`textField` is `Text Field`). A section you add keeps the `label` you set on it.

## A section with one more field

`ContractSection` takes the contract type. One field on `Contract` is the whole change.

```ts
import {
    type Contract,
    type ContractSection,
    ContractPropertyKind,
    defineDocumentation,
    type DefinedDocumentation,
    type IdentitySection,
} from "@adaptive-web/adaptive-ui";

export interface LibraryContract extends Contract {
    /** Package that publishes this contract. */
    readonly library: string;
}

export type LibraryDocumentation = IdentitySection & ContractSection<LibraryContract>;

export function defineLibraryDocumentation<const T extends LibraryDocumentation>(
    documentation: T,
): DefinedDocumentation<T> {
    return defineDocumentation(documentation);
}

export const libraryDocumentation = defineLibraryDocumentation({
    id: "textField",
    contract: {
        library: "foundation",
        properties: [
            {
                id: "disabled",
                kind: ContractPropertyKind.boolean,
            },
        ],
        slots: [],
    },
});
```

`libraryDocumentation.contract.library` is `"foundation"`. `libraryDocumentation.label` is the label made from `textField`, and `libraryDocumentation.contract.properties[0].label` is the one made from `disabled`.

## A profile with a section of its own

Intersect that profile with a section you define. This one carries a `label` the author writes. The defined record keeps that label, and each example stays as it was written.

```ts
export interface Examples {
    /** Name of this set of examples. */
    readonly label: string;

    readonly items: readonly {
        readonly id: string;
        readonly description: string;
    }[];
}

export type ExamplesSection = {
    readonly examples?: Examples;
};

export type CatalogDocumentation = LibraryDocumentation & ExamplesSection;

export function defineCatalogDocumentation<const T extends CatalogDocumentation>(
    documentation: T,
): DefinedDocumentation<T> {
    return defineDocumentation(documentation);
}

export const catalogDocumentation = defineCatalogDocumentation({
    id: "textField",
    contract: {
        library: "foundation",
        properties: [
            {
                id: "disabled",
                kind: ContractPropertyKind.boolean,
            },
        ],
        slots: [],
    },
    examples: {
        label: "Examples",
        items: [{ id: "basic", description: "A field with a visible label." }],
    },
});
```

`catalogDocumentation.examples.label` is `"Examples"`. `catalogDocumentation.contract.library` is still `"foundation"`.

`StructureSection`, `UsageSection`, and the other reference sections join an intersection the same way. A record already annotated as `CatalogDocumentation` has an optional `contract`, so a property's `label` stays optional on that type. The object above includes the contract, so the property's `label` is `string`.
