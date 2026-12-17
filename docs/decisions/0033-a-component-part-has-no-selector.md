# 0033. A part that is a component has no selector of its own

- Status: Accepted
- Date: 2026-12-17
- Package: adaptive-ui

## Context

[0029](0029-a-structure-places-slots-and-a-component-part-is-its-own.md) makes a part that is an instance of another component its own: the component says whether it is interactive, where it shows focus, and what is inside it. The part stays in the structure, because the outer component owns where it sits.

`partSelectors` is one entry per part id, and the generated part names are those same ids. A slot is already absent, because a slot id is not a part id and the content is the consumer's. A part that names a component was still required. That component defines the selectors and the part names of its own parts, so a second selector or a second part name here would address the same element from outside the component that owns it.

## Decision

- `CssPartSelectorsFor` has one selector per part id of the structure except a part that is an instance of another component (`ComponentPartId`). A slot stays out, as it did, because it is not a part id. An extra key or a missing one is an error.
- The generated part names omit that part too. A part shown when a slot is empty is still named.
- The part remains a part id. Style rules and the structure still include it.

## Consequences

- The selectors and the part names of the instance are those of the component it names, defined once with that component.
- A style rule may still name the part. This component has no selector for it, so rendering that rule to CSS has nothing to resolve it with.

## Alternatives

- **Leave the selector and the part name required.** Rejected: the instance would have two selector maps and two part-name lists, and the outer one could only repeat the inner component's or contradict it.
- **Drop the part from `StructurePartId`.** Rejected: the outer component still places it and can say when it is present, and a style rule can still name it. The selector and the generated part name belong to the component.
