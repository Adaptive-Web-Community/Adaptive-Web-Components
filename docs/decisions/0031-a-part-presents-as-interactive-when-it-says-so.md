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
- A state is written only when its selector selects that state. A pseudo-element, an exported part, and `*` have no selector for hover,
  active, or focus, so those states are not written, and a warning names them.
- A value on a fill is the custom property `--<token>-on-<fill>`. The part that owns the fill sets that property to the value of each state
  it has. The child does not grow a selector for the owner's state.

## Consequences

- A component that does not say it is interactive no longer has hover, active, or focus from a property set to a token. One that does, and
  whose parts omit the flag, still does: the parts inherit it.
- A JSON anatomy has no flag. `jsonToStyleSheet` sets the component interactive when `interactivity.interactive` is set, including an empty
  selector, and omits the flag otherwise. The parts inherit that value.
- `{ rest: token }` and the `*Element` treatments still work, and they are the old way to hold a value at rest. A later step removes them
  once each use is a token on a part whose flag already says whether it is interactive. Some, such as the accordion item's button, are
  applied to a part that is interactive, to hold that one value at rest.
- There is no new syntax for the states of a pseudo-element. One that should react to hover, active, or focus needs a selector for that
  state before it can.
- The rules of a child no longer repeat the fill's states. The fill's owner updates the custom property, and descendants inherit it.

## Alternatives

- An omitted flag means the same as the component's selector map, until a part sets `false`. That keeps the old CSS, and the flag does
  nothing until someone sets it.
- Keep `{ rest: token }` and the `*Element` treatments as the way to opt out of hover. The flag already says it, and a treatment can't see
  which part it is applied to.
- Throw when a state has no selector, or when hover is named on a part that is not interactive. The rest is valid CSS, and a warning is
  enough.
- Add a place on the selector map for the states of a pseudo-element now. Nothing needs a pseudo-element that reacts to a state yet.
- Keep a selector on the child for each state of the fill. The child then knows the owner's states, which the custom property does not need.
