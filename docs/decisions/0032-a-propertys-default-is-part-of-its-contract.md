# 0032. A property's default is part of its contract, and a binding applies that default

- Status: Accepted. The flag it calls `nullable` is `optional` ([0034](0034-an-optional-property-is-written-for-its-platform.md))
- Date: 2026-12-15
- Package: adaptive-ui

## Context

A contract property has a value when the author does not set it: `disabled` is `false`, a button's `type` is `button`. That value belongs in the interface docs. The component that implements the contract is a separate definition (decision 0009), and a default written there drifts from the interface.

[0022](0022-component-documentation-layers.md) keeps `defaultChecked` and `defaultValue` off the contract. Those are how an element initializes the value the user changes and restores it on reset, the same role an uncontrolled component gives them. They are not the default of a property the author sets.

## Decision

- `ContractProperty.default` is the value the property has when the author omits it. The `kind` decides what that value is: a boolean, a string, a number, the id of an enumerated value, or an object with each of its fields. `null` is a default only when the property is nullable. `defineDocumentation` checks this, including that an enumerated default is one of the value ids.
- An override of an included property may change its label and description, and may not change its default. An override that omits the default keeps the included one. A component may add a default when the included property has none.
- The generated interface writes the default as `@defaultValue` on the property. The Markdown projection writes it under the property. Both read the resolved contract, so an included default still appears when the component only changes the text.
- The generated module exports `ButtonDefaults`, those same values (`type` is `ButtonType.button`). A contract that includes another spreads that contract's `Defaults`, then its own. A binding receives `WithContractDefaults<ButtonContract, typeof ButtonDefaults>`, so a property with a default may be omitted, and `applyContractDefaults(ButtonDefaults, props)` returns the contract. A property left out or passed as `undefined` gets the default. `null` is a value the author set, when the property is nullable.
- The component does not write the value again. `defaultChecked` and `defaultValue` stay off the contract.

## Consequences

- Changing a default in the documentation and regenerating changes the binding that applies `ButtonDefaults`. A component that still writes `disabled = false` itself can drift; the binding is the place that reads the const.
- A property with no default is required on the props. The contract says the property has a value; the props say the author may leave out the ones that have a default.
- `undefined` means omitted. It is not a state of the property.

## Alternatives

- **A documentation string only** (`@defaultValue` with no const) — The interface docs are right, and the component still writes its own value.
- **The component's default as the source, projected into the docs** — The binding would be the source of a framework-neutral contract, and a second framework would not read it.
- **Generating the component from the contract** — The component definition stays separate (decision 0009). The shared part is the value.
