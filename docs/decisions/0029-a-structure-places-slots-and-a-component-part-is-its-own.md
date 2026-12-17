# 0029. A structure places slots, and a part that is a component is its own

- Status: Accepted, its selector for a component part superseded by [0033](0033-a-component-part-has-no-selector.md)
- Date: 2026-12-04
- Package: adaptive-ui, components-foundation

## Context

The structure began as a list of parts, because it only attached styles. It is now also read to generate templates and anatomy diagrams, and to tell people and agents how a component is put together. For that, a reader needs to know where the content of a slot goes, and what a part that is another component can and can't say.

A contract slot said what goes in it, and the structure said nothing of where it is: a text field's `root` had "optional `start` and `end` slots" in its description. That is the problem [0028](0028-a-part-is-present-when-a-contract-property-says-so.md) solved for presence, a fact left in a sentence. The place can't go on the contract slot, because contracts are shared with `include`: `labelled` has the `label` slot and no structure, and each component that includes it puts the slot somewhere else.

A part could also be an instance of another component (`component`), and still carry `interactive`, `indicatesFocus`, and `parts`. A composed button is interactive by being a button, shows its own focus, and has its own parts. Nothing turns that off or changes it from outside, so those on the reference were either a repeat or a contradiction.

## Decision

- A structure has two kinds of node in `parts`: a part, and `SlotPlacement` (`{ slot: true }`), keyed by the slot id. A placement says where the content goes and nothing else. What belongs there is on the contract slot, once. It has no `label`, `description`, `interactive`, `indicatesFocus`, or `component`: the consumer decides what the content is, so it is not a part and a style can't address it.
- A placement may have `when`, and `parts`, which are what shows when the slot is empty (the text of `label` for the `label` slot), so that fallback is a part that can be styled.
- A part is one of two shapes, told apart by `component`. `ElementPartDefinition` has `interactive` and `indicatesFocus` and no `component`. `ComponentPartDefinition` has a required `component` and can't have `interactive`, `indicatesFocus`, or `parts` (typed `never`): the component says whether it is interactive, where it shows focus, and what is inside it in its own documentation. Reading any of them from a `PartDefinition` still compiles and is `undefined` for a component. Both still have `label`, `description`, and `when`.
- Self is an element: `Structure` has no `component` and no `when`, since it is the component and is always present.
- A part id is unique among the parts of the structure, and a slot id among the slots. A part and a slot may share an id, since a `label` part holds the `label` slot.
- `StructurePartId` is the part ids and excludes the slots, so the CSS selector map, style rules, and generated part names keep their meaning. `StructureSlotId` is the slot ids. `structureNodes` lists both, tagged by `kind`, in the order written, and `structureParts` and `structureSlots` filter it.
- `defineDocumentation` checks that each slot the structure places is a slot of the resolved contract (the included ones too), and checks the `when` of a placement as it does a part's. `unplacedSlots` lists the contract slots with no place.

## Consequences

- A template or a diagram can put each slot where it goes and in order, and a generator or an agent no longer reads it from a description.
- Every consumer of parts is unchanged: the selector map, the style rules, the disabled walk, the focus lookup, and the generated `*Parts`. Only a reader of every node, such as the Markdown projection, sees the slots.
- A component part has to leave its interactivity and focus to the component it names, which a resolved `DocRef` can read later.
- Not every contract slot has a place yet: a structure may leave one out, and `unplacedSlots` finds it. Making that an error waits until the documentation of each component places its slots. The text field is the first to.
- Content the outer component gives the inner one's slots is not modeled yet. A later record adds it, on the instance, without reopening its parts.

## Alternatives

- **The place on the contract slot** (`in: "root"`). Rejected: a shared contract has no structure, and each component that includes it places the slot differently.
- **A third kind of node for a component, beside parts.** Rejected: an instance of a component is an element the component owns and renders, with a place, a presence, and a style hook for how it sits. Only its own behavior is the component's.
- **Optional markers that a composed part may override.** Rejected: there is no case where an instance should present as not interactive, and a value that can only agree or contradict is not data.
- **An ordered `slots` list on each part.** Rejected: it would split the order of the content between two lists, and a placement could not have a `when` or a fallback in the place it appears.
- **A slot as a part with a flag**, so that it could take a description and a style. Rejected: the description of a slot is the contract's, and consumer content is not something a style addresses.
- **Check that every contract slot is placed now.** Deferred: about forty documentation files have slots and no places, and writing those places is its own step.
