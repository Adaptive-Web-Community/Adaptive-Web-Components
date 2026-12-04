# 0028. A part is present when a contract property says so

- Status: Accepted
- Date: 2026-12-04
- Package: adaptive-ui

## Context

A structure lists the parts of a component, and the prose of a part says when that part is shown: a progress bar shows `determinate` when `value` is known, and a search shows `clear` when there is a value. That condition is not in the data, so a reader, a generator, or a check has to guess it from a sentence.

[0022](0022-component-documentation-layers.md) keeps style conditions on the contract. A condition is a boolean or an enumerated property that styles key on. A string or a number is never one. Presence is a different question, and it has to be able to read a property that is not a style condition, such as a nullable `value`.

## Decision

- A part may have `when`. Without one, the part is always present. `when` is one clause, or a list of clauses that all have to hold.
- A clause is one of three tests of a contract property, including a property of a contract this one includes:
  - `boolean`, and the property is a boolean (`{ property: "readOnly", boolean: true }`).
  - `equals`, and the property is a string, a number, or an enumerated property equal to one of its value ids (`{ property: "type", equals: "password" }`).
  - `nonNull`, and the property is nullable (`{ property: "value", nonNull: true }`, or `false` when the property is null).
- `defineDocumentation` checks every clause. `partWhenHolds` is the one reading of a clause for a set of values.
- `when` is not a style condition, and it adds no selector.

The part is named for the role that appears. `readOnly` is the part that presents that state, and `clear` is the part that clears the value. `indicator` only says that a state is shown.

## Consequences

- A generator can say when a part is present, and a check can reject a clause that names a missing property or uses an operator the property can't be tested with.
- A part that is present for one of several values, or when a string is non-empty, is not this language. An empty string is a value. A test of that kind is a property of its own, named for what it tests, as 0022 says for a state that isn't a property yet.

## Alternatives

- **A free expression**, with and, or, not, and comparisons. Rejected: a clause would have more than one reading, and a check could not say which operator a property allows.
- **Reuse style conditions.** Rejected: presence has to test a nullable value, and a condition is a boolean or an enum that styles key on.
- **A `hasValue` property for every part that comes and goes.** Rejected for null: the property already says whether it has a value. Kept for a test that is not null, equality, or a boolean, which stays a property named for the test.
