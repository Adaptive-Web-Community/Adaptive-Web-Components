# 0031. A part presents as interactive when it says so

- Status: Accepted
- Date: 2026-12-11
- Package: adaptive-ui
- Supersedes: in [0030](0030-a-fill-is-the-context-of-its-content.md), the selectors a child grew for each state of a fill

## Context

A property set to an interactive token — the value is the token, not a set that names states — was written in every state the token has,
whenever the component's selector map had a selector for that state. `ElementPartDefinition.interactive` says whether the part presents as
interactive, and the renderer did not read it. A heading and a border took hover, active, and focus. The way to hold a value at rest was to
name the states, `{ rest: token }`, and the `*Element` treatments (`foregroundStrongElement` and the others) are that convention.

Disabled paints the component, including a part that does nothing when the user acts on it. A text field's description, required indicator,
and validation text are not interactive. Marking them so would say that activating them does something, and they still fade. The label
can be interactive because activating it focuses the input, and that is not why it fades. `{ rest: token }` is also a different choice, made
with the same spelling. The accordion item's bottom border is the division between this item and the next, and the next item shares the line.
Fading it would say the division became unavailable. A card shadow's disabled value is `0`, so following it removes the shadow and the stack
changes. The item's place did not. A control's own stroke does fade: `densityBorder` on a button is the control. The same `borderFill` is a
state of the control there and a list rule on the accordion item. The part cannot say which. The host carries the heading color, which fades,
and the rule, which does not.

A pseudo-element, an exported part, and `*` cannot take `:hover`, `:active`, or `:focus-visible`. The states shared one selector, and the
later state won, so the rest showed the active colour.

[0030](0030-a-fill-is-the-context-of-its-content.md) put each state of a fill on the child (`:host(:hover) .label`). The child had to know the
owner's states. A value on a fill is a custom property, `--<token>-on-<fill>`, and the child can refer to that and be unaware of the change.

## Decision

- A part presents as interactive when `interactive` is `true`, or, when it is omitted, when the part it is in does. The component's omitted
  value is not interactive. `true` presents as interactive even when the part it is in does not. The context, `*`, a missing structure, and a
  part the structure doesn't have use the component's value.
- A property set to a token has hover, active, and focus when the part presents as interactive, and otherwise its rest and its disabled,
  when the component can be disabled. Hover, active, or focus named on a part that does not present as interactive are not written, and a
  warning says so. Rest and disabled may still be named.
- `{ rest: token }` means the property has a rest and no other state. It is a paint that does not depict the component: the rule between
  items, and a shadow that stays when the component is disabled. The disabled value of the token is not written. Naming `disabled` in a set
  means the paint depicts disabled and names no pointer state, which is what an `*Element` treatment does. On a quiet part the outcome
  matches a bare token. On an interactive part it holds that one property off hover, as the accordion item's button does.
- A state is written only when its selector selects that state. A pseudo-element, an exported part, and `*` have no selector for hover,
  active, or focus, so those states are not written, and a warning names them.
- A value on a fill is the custom property `--<token>-on-<fill>`. The part that owns the fill sets that property to the value of each state
  it has. The child does not grow a selector for the owner's state.

## Consequences

- A component that does not say it is interactive no longer has hover, active, or focus from a property set to a token. One that does, and
  whose parts omit the flag, still does: the parts inherit it.
- A JSON anatomy has no flag. `jsonToStyleSheet` sets the component interactive when `interactivity.interactive` is set, including an empty
  selector, and omits the flag otherwise. The parts inherit that value.
- `{ rest: token }` whose only reason was to opt out of hover is the old way to hold a value at rest. A later step removes those once each
  use is a token on a part whose flag already says whether it is interactive. A `{ rest: token }` that does not depict the component stays:
  the accordion item's `borderFillBottom`, the accordion's top rule, a row's bottom rule, and `elevation.card.treatment`
  (`{ rest: elevation.card.$root }`). `elevation.card.treatment.interactive` follows the token, including the removal, for a card that is a
  control. An `*Element` treatment on an interactive part, such as the accordion item's button, stays too: it depicts disabled without hover.
  The two `{ rest: token }` uses look alike. Removing the one that does not depict the component paints disabled onto a rule or a shadow.
- There is no new syntax for the states of a pseudo-element. One that should react to hover, active, or focus needs a selector for that
  state before it can.
- The rules of a child no longer repeat the fill's states. The fill's owner updates the custom property, and descendants inherit it.

## Alternatives

- An omitted flag means the same as the component's selector map, until a part sets `false`. That keeps the old CSS, and the flag does
  nothing until someone sets it.
- Keep `{ rest: token }` and the `*Element` treatments as the way to opt out of hover. The flag already says it, and a treatment can't see
  which part it is applied to. A `{ rest: token }` that does not depict the component is a different use, and it stays.
- Drop disabled from a bare token on a part that is not interactive, and let a set that names `disabled` opt back in. The description would
  be the special authoring and the border the ordinary one. The ordinary paint is the one that depicts the component.
- A flag on the part for whether it depicts disabled. The host is one part. The heading color depicts the item and the bottom border does not.
- Classify `borderFill`, or shadow, as never following state. A button's stroke is the same property, and it follows disabled.
- Throw when a state has no selector, or when hover is named on a part that is not interactive. The rest is valid CSS, and a warning is
  enough.
- Add a place on the selector map for the states of a pseudo-element now. Nothing needs a pseudo-element that reacts to a state yet.
- Keep a selector on the child for each state of the fill. The child then knows the owner's states, which the custom property does not need.
