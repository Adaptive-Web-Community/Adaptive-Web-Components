# 0034. An optional property is written for its platform

- Status: Accepted
- Date: 2026-12-18
- Package: adaptive-ui

## Context

A contract property may have no value (`name`, `href`, `maxLength`). [0022](0022-component-documentation-layers.md) recorded that as `nullable` and generated one TypeScript type, `T | null`, because a custom element property is always present and an unset attribute is `null`.

The contract is also the interface a caller passes, and that caller is not always an element. Omitting a property (`name?: string`) and passing `null` are different types. One generated interface cannot be both. A required `T | undefined` is the element shape with another token.

## Decision

- The flag is `optional`. It says the property may have no value. A boolean is not optional: unset is `false`. `isOptionalProperty` tells. An override of an included property may not change it.
- `optionalProperties` on `generateTypeScriptContractSource` (and `--optional-properties` on `aui generate-contract-typescript`) chooses the spelling. `nullable`, the default, writes `name: string | null`. `optional` writes `name?: string`. One generation uses one form, including every contract it includes.
- A default of `null` is no value. The `nullable` form emits it (`name: null` on `Defaults`, `@defaultValue null`). The `optional` form omits it: the caller leaves the property out, and `null` is not a value of `name?: string`.
- Markdown says the type is optional. It does not pick `null` or an omitted property.

## Consequences

- `ContractProperty.nullable` and `isNullableProperty` are gone. Documentation that set `nullable: true` sets `optional: true`. Generated element contracts stay `T | null` until a generation asks for `optional`.
- A web component class can declare an optional property. The instance still has it, and the reflected value of an unset attribute is `null`, so the element projection stays `T | null`.
- `applyContractDefaults` is unchanged: `undefined` means omitted, and `null` is a value the author set when the property's type includes it.

## Alternatives

- **One type, `name?: string | null`.** Every reader handles both, which is the confusion the two forms exist to avoid.
- **A required `name: string | undefined`.** The property is still present. The caller who omits it is the `optional` form.
- **Keep the name `nullable`.** It names the element spelling, and the contract is the fact, not that spelling.
