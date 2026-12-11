# 0030. A fill is the color context of what is on it, found as the styles are rendered

- Status: Accepted. The selectors a child grew for each state of a fill are superseded by [0031](0031-a-part-presents-as-interactive-when-it-says-so.md)
- Date: 2026-12-02
- Package: adaptive-ui
- Supersedes: in [0013](0013-a-value-on-a-fill-is-made-in-the-context-of-the-fill.md), the value on a fill that a treatment says
  (`onFill`), `activeFollowsRest`, and black or white as tokens

## Context

Decision 0013 made a value on a fill explicit: a treatment said `onFill(token)`, on the background fill of its rule, or
`onFill(token, { fill })` for another fill. Everything else was the token itself, in the color context of the scope. So the author had to
know which tokens are relative to the context and say where each is, and a part under a fill had to name that fill (the tree item's
button names the stealth fill of the control). A design tool, like the designer, sees it the other way: what is on a fill is in its
context.

Black or white kept its rest when it was pressed (`activeFollowsRest`), a flag on the pair, because the active depends on the rest and
the hover, and a value made in one context at a time can't see them.

## Decision

- A **fill is the color context of what is on it.** A value of a token that depends on the color context, which the library tells
  (`dependentsOf` and `ownTokensOf`), is made on a fill, `--<token>-on-<fill>`, and a rule refers to the token with a plain ref:
  - the **content** of an element, its foreground, is on the background fill of its own rule;
  - the **box** of an element (its background, borders, outline, shadow), and content without a fill of its own, are on the nearest fill
    of a part above it, in the states of that part. Above the parts is the context of the scope.
- A fill is a color, or a set of colors, that isn't the color context itself. A gradient isn't a context.
- A fill above with a condition is joined with the rule, and one whose condition can't match with it is left out. Where a fill above is
  always there, the token itself isn't written.
- Rendering returns the rules and the values on a fill they refer to in one pass (`renderStyleRules`, `compileStyleRules`), and the CSS of
  the tokens of each scope is written from those (`onFillCSS`), as the library writes a value of the type of the token.
- **The context in each state**, `color.contextStates`, is what a recipe reads to decide across the states of a fill. A token that
  depends on it is made once with the states of the fill; any other is made in the context of each state.
- **Black or white is the end of a palette** (`endDeltaColorSet`, `color.<palette>.foreground.end`), by deltas in each state, with the
  shared stroke delta when disabled. It reads the context in each state, so the active keeps the end of the rest, and the flag goes.

## Consequences

- An author refers to tokens, and the pairs follow where the tokens are. Any combination works, as with 0013, without saying it.
- The rules of the reference components are those of the explicit pairs, with the end foregrounds where black or white was, and the
  values are the same in rest, hover, active and focus. The disabled foreground of the ideal, discernible and readable fills is the
  shared disabled stroke, not 30% of black or white.
- A part on a fill takes the states of the fill, not its own, for a token on it: the background of a part follows the hover of the
  component. The rules joined to the state of a part above are more specific, which can change which rule wins.
- A pseudo-element and an exported part have no state of their own, and take those of the context.
- Only the rule's own fill and the parts above are looked at. A fill set on the same part by another rule, with other conditions, is not.
- A legacy JSON anatomy has flat parts, so the fill above each of its parts is the one of the context.

## Alternatives

- **An explicit marker** (`onFill`, decision 0013): the author has to know which tokens are relative to the context, and name a fill
  for a part under one.
- **Treatment tokens own their pairs**, a list kept with each treatment: still made by hand, and a rule that composes treatments has
  pairs that no treatment has.
- **A full grid**, every token that depends on the context on every fill: about 89,000 custom properties for each scope.
- **`activeFollowsRest` on the pair, or as metadata of the black or white tokens**: a flag that only one recipe needs, and that the pair
  carries for it. A recipe that reads the states decides it itself.
- **`color.context` itself as a set of states**: every recipe reads the context as one color, and would have to take the rest.
- **Every recipe of a set reads the states now**: the values of the strokes and the fills would change. Only the end recipe needs it, and
  others can follow.
