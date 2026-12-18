# Migrating from 0.14 to 1.0

The 1.0 beta moves the design tokens to the [design token library](https://github.com/nicholasrice/design-token-library),
and the colors, palettes, and gradients to plain data with functions. The beta is not a drop in replacement, but where a
name only changed, or a call can be adapted, the old one is still exported and deprecated, with what to use instead.
Everything that is deprecated is removed before 1.0.

This is updated as each part of the package is migrated. A part that is not in this list has not changed yet.

## Colors, palettes, gradients, and recipes

A color is a [DTCG color](https://www.designtokens.org/tr/2025.10/color/) object, and a palette and a gradient are plain
objects too. What was a method of one is a function of it.

### Renamed, the old name is the new one

| 0.14 | 1.0 |
| --- | --- |
| `_black`, `_white` | `black`, `white` |
| `luminanceSwatch` | `luminanceColor` |
| `swatchAsOverlay` | `colorAsOverlay` |
| `interactiveSwatchSetAsOverlay` | `colorSetAsOverlay` |
| `conditionalSwatchSet` | `conditionalColorSet` |
| `PaletteDirectionValue` | `PaletteDirection` |
| `deltaSwatch` | `deltaColor` |
| `contrastSwatch` | `contrastColor` (can also start the search at an index) |

A swatch is now only a color that is in a palette, like `palette.swatches` and `swatchAt`.

### Adapted, the old call works

| 0.14 | 1.0 |
| --- | --- |
| `deltaSwatchSet(palette, reference, rest, hover, active, focus, disabled, disabledPalette, direction, zeroAsTransparent)` | `deltaColorSet(palette, reference, deltas, options)` |
| `contrastAndDeltaSwatchSet(...)` | `contrastAndDeltaColorSet(palette, reference, minContrast, deltas, options)` |
| `idealColorDeltaSwatchSet(...)` | `idealColorDeltaSet(palette, reference, minContrast, idealColor, deltas, options)` |
| `resolvePaletteDirection(direction)` | a direction is only a value |
| `Color.parse`, `Color.from`, `Color.fromRgb`, `Color.transparent`, `Color.isTransparent`, `Color.asOverlay`, `Color.unsafeOpacity` | `parseColor`, `rgbColor`, `transparent`, `isTransparent`, `asOverlay`, `withAlpha` |
| `PaletteOkhsl.from` | `createPaletteOkhsl` |
| `new LinearGradient(...)`, `new ConicGradient(...)`, `new RadialGradient(...)` | `linearGradient`, `conicGradient`, `radialGradient` |

The deltas of the sets are `{ rest, hover, active, focus, disabled }`, all of them, where `deltaSwatchSet` used the rest
delta when there wasn't one for the disabled state, and the options are `{ disabledPalette, direction, zeroAsTransparent }`.

### Replaced by a function, the old member is gone

The objects are plain data now, so what was a method or a property is a function of the object.

| 0.14 | 1.0 |
| --- | --- |
| `color.toString()`, `color.createCSS()` | `formatColor(color)` |
| `color.relativeLuminance` | `colorLuminance(color)`, or `relativeLuminance(paint)` for a color or gradient |
| `color.contrast(other)` | `contrast(color, other)` |
| `color.color` (the color of culori) | the color is the DTCG color, `toCulori(color)` has the one of culori |
| `gradient.toString()`, `gradient.createCSS()` | `formatGradient(gradient)` |
| `palette.get(index)` | `swatchAt(palette, index)` |
| `palette.closestIndexOf(reference)` | `closestSwatchIndex(palette, reference)` |
| `palette.delta(reference, delta, direction)` | `deltaColor(palette, reference, delta, direction)` |
| `palette.colorContrast(reference, minContrast, startIndex, direction)` | `contrastColor(palette, reference, minContrast, direction, startIndex)` |
| `palette.lastIndex`, `palette.reversedSwatches` | `palette.swatches.length - 1`, `reversedSwatches(palette)` |
| `BasePalette` | `createPalette(source, swatches)` |
| `RelativeLuminance` | `relativeLuminance(paint)` and `contrast(a, b)` |
| `DesignTokenMultiValuePaint` | a list of paints is a list in the value of a token |
| the `PaletteDirection` that could be a function | a direction is only a value |

### Behavior

- A color that has opacity has an unknown relative luminance (`NaN`), as before, unless it is an overlay from `asOverlay`,
  which keeps the color it stands in for as `intendedColor`.
- A gradient may also be a DTCG gradient, a list of stops with a color and a position from 0 to 1, which is a linear
  gradient from the top to the bottom for what needs the rest.
- Colors, palettes, and gradients are frozen, and their types are readonly, as the values of tokens are.

### Removed

| 0.14 | 1.0 |
| --- | --- |
| `PaletteRGB`, `PaletteRGBOptions` | `createPaletteOkhsl`, whose steps are perceptually even, or `createPalette(source, swatches)` for swatches of your own |

### Removed with the tokens they were for

These were types and functions of the design tokens that are replaced by the token library. A recipe is a function now.

`ColorRecipe`, `ColorRecipeBySet`, `ColorRecipeBySetEvaluate`, `ColorRecipeEvaluate`, `ColorRecipePalette`,
`ColorRecipePaletteEvaluate`, `ColorRecipePaletteParams`, `ColorRecipeParams`, `InteractiveColorRecipe`,
`InteractiveColorRecipeBySet`, `InteractiveColorRecipeBySetEvaluate`, `InteractiveColorRecipeEvaluate`,
`InteractiveColorRecipePalette` and `InteractiveColorRecipePaletteEvaluate`.

## Derived values are expressions

A value that is calculated from other tokens is an expression, plain data of numbers, dimensions, refs of the library to
tokens, and math. It is written to CSS as a `calc()` of the custom properties of the tokens it refers to, so a change to one of
the tokens still changes the result in the browser. This is new, there is nothing to replace, except a `calc()` string
that was the value of a token.

| 0.14 | 1.0 |
| --- | --- |
| a `calc(...)` string as the value of a token | an expression of `add`, `subtract`, `multiply`, `divide`, `pow`, `round`, `min`, and `max`, with a ref of the library (`refs<Tokens>().size`, or `ref("size")`) for a token in it |
| `resolve(token)` in a function value | a ref of the library, which is typed by the value of the token |

A token of the `expression` type holds a number, a dimension, or an expression. `evaluate(value, library)` gets the number
or dimension of an expression when it is needed in code, with the values of the tokens of the library and the rules of
units that CSS has. Any `calc()` string that was written for a
value of a token needs to be written as an expression, since a string is no longer a value of a token that is calculated.

An operand that is a token is a ref of the library, and the expression keeps it (`ConfiguredOperand`, `ConfiguredExpression`), so the library
knows the tokens an expression depends on (`dependenciesOf`), and tokens that use each other are its `CircularReferenceError`. The library
resolves the refs in the `$value` of the token, which is then a number or a dimension; the expression is read with `configuredValueOf`.
`Operand` and `Expression` are the value as it is read, and `ConfiguredOperand` is it as it is given. The 1.0 betas before this one had
`Reference`, `{ ref: "size" }`, a path that is not a ref, and `TokenRef`; both are gone, and nothing needs to be written in their place: `add(refs.size, 2)`
takes the ref as before. `formatExpression(value, property)` and `evaluate(value, library)` take a `ConfiguredOperand` value, which is what
`configuredValueOf(token)` returns, and not `token.$value`.

## Type ramps

A type ramp is a set of tokens in a library, from `minus2` to `plus6`, whose positions are fixed or calculated from a
scale. It is one thing, so a scale is a ramp that has the tokens of the scale next to the positions
(`docs/decisions/0005-a-type-ramp-is-a-ramp.md`).

| 0.14 | 1.0 |
| --- | --- |
| `new TypeRampTokenGroup(name, ...positions)` | `typeRamp({ minus2, minus1, base, ... })`, the configuration of a group of the library |
| `new TypeScaleTokenGroup(name, baseSize, multiplier, lineHeightRatio, lineHeightMultilineRatio, lineHeightSnap)` | `typeScale(scale, baseSize, multiplier, lineHeightRatio, lineHeightMultilineRatio, lineHeightSnap)`, where `scale` is the refs of its group, `refs<Tokens>().typography.ramp.body` |
| `ramp.base.fontSize` (the tokens of a position) | `ramp.fontSize.base` (the positions of a property), which is the name the tokens had: `typography.ramp.default.fontSize.base` |
| `TypeRampPosition` (a class of the tokens of a position) | `TypeRampPosition` is the name of a position, `"minus2"` to `"plus6"`, and `typeRampPositions` is the list |
| a size or a line height as a string, `"14px"` | a dimension, `px(14)`, or any expression |

The name of the group is where the group is in the library, not an argument, and `typeScale` takes the refs of its group,
since the positions refer to the tokens next to them. The base size and the line height snap of a scale
are dimensions, and the positions are expressions of the tokens of the scale (`calc(base * pow(multiplier, 2))`, and
`round(fontSize * lineHeightRatio, lineHeightSnap)` for the line heights), where they were `calc()` strings that the class
wrote, so a change to the multiplier, the ratios, or the snap changes the whole ramp as before. The font variations of a
position are still empty.

## Typography tokens

The tokens of the default, body, and label fonts and the type ramps are a group `typography` of a library, `typography` is
its configuration, and `createTypographyLibrary()` creates a library of only these. The names of the tokens and their
values are the same as before, with these changes:

- A font family is a list, as DTCG has it: `["Arial", "Helvetica", "sans-serif"]`.
- A font weight is a number or a DTCG keyword, and the default is `"normal"`. `StandardFontWeight` is not needed.
- There is a new type ramp for body copy, `typography.ramp.body`, a scale of `16px` with a multiplier of `1.21` and a line
  height ratio of `1.35`.
- The tokens are not instances of a class, so they don't have `withDefault`, `getValueFor`, or `setValueFor`. A token of the
  library has its value, `token.$value`, and `token.set(value)`.

### Deprecated, the old name is the token

The design tokens that were exported are still exported, and each is the token of the same name in a library, so what
used them keeps one name. Everything is deprecated, and what a token is has changed (above), so a use of `withDefault`,
`getValueFor`, or `setValueFor` needs to be updated.

| 0.14 | 1.0 |
| --- | --- |
| `fontFamily`, `bodyFontFamily`, `labelFontFamily` | `typography.fontFamily.default`, `.body`, `.label` |
| `fontWeight`, `bodyFontWeight`, `labelFontWeight` | `typography.fontWeight.default`, `.body`, `.label` |
| `fontStyle`, `bodyFontStyle`, `labelFontStyle` | `typography.fontStyle.default`, `.body`, `.label` |
| `typeRampDefault` | `typography.ramp.default` (and `typeRampDefault.fontSize.base`, not `typeRampDefault.base.fontSize`) |
| `StandardFontWeight` | a number, or a keyword like `"normal"` and `"bold"` |

These are the tokens of one library that Adaptive UI creates, so the tokens of a library that is made with `extend` are not
the ones that are exported. `TypeRampTokenGroup` and `TypeScaleTokenGroup` have no replacement of the name, see the type
ramps.

## Palettes, the color context, and the layers

These tokens are in the token library now, as a tree of tokens (`palettes`, `colorContext` and `layer` are the configs, and
`createLayerLibrary()` is a library with all of them). The tokens of the legacy `reference` that were the same value have the
same name (the CSS of a state is the exception, below), and the parity snapshot gives the same swatches and layer colors. The tokens that were exported are still
exported, deprecated, as in the typography tokens, see below.

| 0.14 | 1.0 |
| --- | --- |
| `neutralBaseColor`, `neutralPalette` (and `accent`, `highlight`, `critical`, `warning`, `success`, `info`) | `color.neutral.base`, `color.neutral.palette` |
| `paletteStepCount` | `color.paletteOptions.stepSize`, the step between swatches in points of lightness on a scale of 100, where the count is `floor(100 / stepSize)` (`1.5` is the 66 swatches). `stepCountFor(stepSize)` is the function. No deprecated name: the token is a size and not a count |
| `paletteLightEndSaturation`, `paletteDarkEndSaturation` | no tokens: they are the `lightEndSaturation` and `darkEndSaturation` options of `createPaletteOkhsl`, which a palette that is set as the value of a palette token can use |
| `disabledPalette` | `color.disabled.palette`, the palette of the layers (the neutral palette) until it is set |
| `colorContext` | `color.context`. A layer is `library.extend({ color: { context: { $value: layerColor } } })` |
| `layerPalette` | `color.layer.palette` |
| `layerFillBaseLuminance` | `color.layer.fill.ramp.baseLuminance` |
| `layerFillRestDelta` | `color.layer.fill.restDelta` |
| `layerFillHoverDelta`, `layerFillActiveDelta`, `layerFillFocusDelta`, `layerFillDisabledDelta` | `color.layer.fill.interactiveDeltas.<state>`, where `rest` is a ref to `restDelta` |
| `layerFillFixedBase`, `layerFillFixedMinus1`..`4`, `layerFillFixedPlus1`..`4` | `color.layer.fill.ramp.base`, `minus1`..`minus4`, `plus1`..`plus4` |
| `layerFillFixedRecipe`, `layerFillInteractiveRecipe` | not tokens: `layerRecipes.rampFill` and `layerRecipes.interactiveFill`, recipes of the library, which `override()` replaces in an extended library |
| `layerFillInteractive`, `layerFillInteractiveRest`, `Hover`, `Active`, `Focus`, `Disabled` | `color.layer.fill.interactive`, one token whose value is `{ rest, hover, active, focus, disabled }`. In CSS the rest is `--color-layer-fill-interactive`, not `...-interactive-rest` |
| `LayerBaseLuminance` | `LayerBaseLuminance` |

### Deprecated, the old name is the token

`neutralBaseColor`, `neutralPalette` (and the other palettes), `disabledPalette`, `colorContext`, `layerPalette`, `layerFillBaseLuminance`, `layerFillRestDelta`,
`layerFillHoverDelta`, `layerFillActiveDelta`, `layerFillFocusDelta`, `layerFillDisabledDelta`, `layerFillFixedBase`,
`layerFillFixedMinus1`..`4`, `layerFillFixedPlus1`..`4` and `layerFillInteractive` are exported from `reference/deprecated.ts`, each the
token of the table above in the library that Adaptive UI creates. What a token is has changed, see the typography tokens.

Not exported, with what to use: `layerFillInteractiveRest`, `Hover`, `Active`, `Focus` and `Disabled` (a state of an interactive token is not a
token: use `layerFillInteractive.$value.rest`, or `--color-layer-fill-interactive-<state>` in CSS), and `layerFillFixedRecipe` and
`layerFillInteractiveRecipe` (the recipes are not tokens: they are `layerRecipes.rampFill` and `layerRecipes.interactiveFill`).

`InteractiveValues<T>` (a value for each of the five states) is renamed `InteractiveSet<T>`, in which every state is optional: a set has the states that it has, and `null` clears one. The old name is
still exported, deprecated, with the meaning it had. Use `Record<InteractiveState, T>` where there has to be a value for each state.

A palette is a token of the `palette` type, and is not CSS: it has no custom property. `paletteRecipes.paletteFrom(color, stepSize)` makes the
palette of a color token, for a palette of a system's own. A delta is a token of the `delta` type, and is not CSS either, as it wasn't in 0.14,
since only a recipe reads it.

### Interactive values

The values of the states of an interactive element (`rest`, `hover`, `active`, `focus`, `disabled`) are one token of the `interactive` type, `InteractiveToken<V>`, whose value is `InteractiveSet<V>`, and not a token for each
state, see [decision 0006](../../docs/decisions/0006-interactive-values-are-one-token.md). The value of the token is a recipe of the library, so it is calculated once. The deltas that it reads are tokens of the `delta` type in a group
(`InteractiveDeltaTokens`, of the states that it says, all five unless it says `InteractiveDeltaTokens<InteractiveState.hover | InteractiveState.active>`), and the recipes take them as an `InteractiveSet<number>` and give a color for each state that has one. In CSS `--x` is the rest and a state is `--x-<state>`, and only a state that has a value is written. The recipe functions (`deltaColorSet` and the others) are as they were,
and a set of colors is an `InteractiveToken<Color>`, the `InteractiveColorSet` that they give: the recipe decides which states have a color, and a state that has no value is not there
(`null` clears one on purpose), so not even the `rest` is needed.

The `interactive` converter of `adaptiveConverters()` now returns a record, `{ "": rest, hover, … }`, which the library writes as `--x` and `--x-hover`, named as it names every other property (design token library 0.3). It was `(value, token) => string`, a string of the properties with the names made by the converter. A set with no `rest` no longer writes an empty `--x:;`, which `var()` would have taken as a value instead of using its fallback. If you wrote your own converters from this one, return a record.

## Color sets

The 84 color sets (a fill or a stroke of each of the seven palettes), the minimum contrasts, the deltas of the recipes, the focus stroke, and the
foregrounds at the ends of each palette are tokens in the library, in the `color` group (`color` is the config and `createColorLibrary()` is a library of
the colors, the palettes, the color context, and the layers). The parity snapshot gives the same colors for every set and for the focus stroke
in all the scenarios. Each set is one interactive token whose value is `{ rest, hover, active, focus, disabled }`,
and not a token for each state. The recipes are the same functions as before. A minimum contrast is a token of the `contrastRatio` type,
a delta one of the `delta` type, the WCAG level one of the `wcagContrastLevel` type, and a switch like `asOverlay` one of the `boolean`
type. None of them is CSS, as in 0.14, since only a recipe reads them.

| 0.14 | 1.0 |
| --- | --- |
| `accentFillStealth` (and `highlight`, `critical`, `warning`, `success`, `info`, `neutral`; `Stealth`, `Subtle`, `SubtleInverse`, `Ideal`, `Discernible`, `Readable`) | `color.accent.fill.stealth` etc. |
| `accentStrokeSafety` (and the others; `Safety`, `Stealth`, `Subtle`, `Discernible`, `Readable`, `Strong`) | `color.accent.stroke.safety` etc. |
| `accentFillStealthRecipe` etc., `createTokenColorRecipeAccent` (and the others), `createTokenColorSet` | not tokens: a set is what the recipe made, and the recipes are `colorRecipes`, recipes of the library that `override()` replaces in an extended library. `createColorSets({ palette })` makes the sets of a palette of a system, from a ref to its palette token |
| `fillStealthRestDelta`, `fillStealthHoverDelta`, ... (`fill`: `Stealth`, `Subtle`, `Ideal`, `Discernible`, `Readable`; `stroke`: `Safety`, `Stealth`, `Subtle`, `Discernible`, `Readable`, `Strong`) | `color.deltas.fill.stealth.rest`, `.hover`, `.active`, `.focus`, `.disabled` etc. `subtleInverse` reads `subtle` the other way and has none of its own |
| `fillIdealRecipe` etc. (`color.shared.*.recipe`) | not tokens |
| `wcagContrastLevel` | `color.wcagContrast.level`, a token of the `wcagContrastLevel` type |
| `minContrastSafety`, `Subtle`, `Ideal`, `Discernible`, `Readable` | `color.wcagContrast.minContrast.safety` etc. |
| `strokeStrongMinContrast` | `color.wcagContrast.minContrast.strong` |
| `neutralAsOverlay` | `color.neutral.asOverlay`, a token of the `boolean` type |
| `focusStrokePalette`, `focusStrokeMinContrast` | `color.focusStroke.palette`, `color.focusStroke.minContrast` |
| `focusStroke` | `color.focusStroke.$root` (CSS `--color-focusStroke`) |
| `focusStrokeOuter`, `focusStrokeInner` | not tokens of the library: black or white for the readable contrast with the color context, and the inner with the outer. Use the end of a palette, like `color.neutral.foreground.end.readable`. The deprecated exports are tokens of a library that extends the reference one with the two, made by the deprecated recipe |
| `blackOrWhiteDiscernibleRecipe`, `blackOrWhiteReadableRecipe` (a recipe that a style module composed with a background) | `color.<palette>.foreground.end.discernible` and `.readable`, the end of the palette for the color context with the contrast of the level, the light end first (`endDeltaColorSet`). It moves by `color.deltas.foreground.end` in each state (`0` by default) and by the shared stroke delta when disabled, where black or white was 30% opacity, and it reads the context in each state (`color.contextStates`), so the active keeps the end of the rest. A treatment refers to it, and it is made on the fill it is on, see the treatments |
| `WcagContrastLevel` | `WcagContrastLevel`, with `WcagContrastLevelToken` |

### Deprecated, the old name is the token

The sets (`accentFillStealth` and the other 83), the deltas (`fillStealthRestDelta` and the other 54), `wcagContrastLevel`, `minContrastSafety`..`minContrastReadable`,
`strokeStrongMinContrast`, `neutralAsOverlay`, `focusStrokePalette`, `focusStrokeMinContrast`, `focusStroke`, `focusStrokeOuter`, and `focusStrokeInner` are exported from
`reference/deprecated.ts`, each the token of the table above in the library that Adaptive UI creates, which is extended with the outer and inner focus strokes of 0.14.
What a token is has changed, see the typography tokens.

`blackOrWhiteByContrast` and `blackOrWhiteByContrastSet` are deprecated: use the end of a palette (`endDeltaColorSet`), which reads the context in each state.
They are not recipes of `colorRecipes`. The deprecated focus-stroke tokens still call `blackOrWhiteByContrast`.

Not exported, with what to use: the token of a state of a set (`accentFillStealthRest`, `Hover`, and so on: use `accentFillStealth.$value.rest`, or the property `--<name>-<state>` in CSS), and the recipes
(`accentFillStealthRecipe` and the others, `blackOrWhiteDiscernibleRecipe`, `blackOrWhiteReadableRecipe`, and `createTokenColorRecipeAccent` and the others).

### Disabled

The disabled color is fixed in tokens (decision [0008](../../docs/decisions/0008-disabled-is-fixed-in-tokens.md)), so the colors are the same:

- Every recipe with a color at rest has the disabled delta of its kind, `color.disabled.fillDelta` (3) or `color.disabled.strokeDelta` (8), as a ref in its own
  `disabled` delta. The stealth and safety recipes have `0` (transparent). The number is the same as before, so the colors are.
- The disabled palette is the palette of the layers until it is set, which is the neutral palette until it is set, so the colors are the same by default.
- The focus delta of each recipe is its rest delta until it is set.

## Shadows and elevation

A shadow is the DTCG shadow value of the token library (`DesignToken.Values.Readonly.Shadow`), one layer or several, and not a class:
`shadow(color, offsetX, offsetY, blur, spread)` makes a layer in `px`, and the library's `convert(DesignToken.Type.Shadow, shadow)` writes it as
it writes a shadow token. The shadows of the elevation are tokens in the library, in the `elevation` group (`elevation` is the config and
`createElevationLibrary()` is a library of the shadows and the colors they read). The core has no elevation: the shadow of a height is the
reference system's, as it was.

| 0.14 | 1.0 |
| --- | --- |
| `new Shadow(color, xOffset, yOffset, blurRadius, spread)` | `shadow(color, offsetX, offsetY, blur, spread)` |
| `shadow.createCSS()` | `convert(DesignToken.Type.Shadow, shadow)`, from the library |
| `shadow.xOffset`, `yOffset`, `blurRadius`, `spread` (numbers) | `shadow.offsetX`, `offsetY`, `blur`, `spread` (dimensions, `{ value, unit: "px" }`) |
| a `DesignTokenMultiValue` of shadows | a list of layers, which a DTCG shadow can be |
| `ShadowValue`, which could be a string | `DesignToken.Values.Readonly.Shadow`, from the library |
| `createTokenShadow(name)` | a token of the `shadow` type in the config |
| `elevationRecipe`, a token whose value was the recipe | `elevationRecipes.elevationShadow(color, size)`, a recipe of the library, which a system replaces with `override()` |
| `ElevationRecipe`, `ElevationRecipeEvaluate` | none: an override of `elevationShadow` takes its types, a function of the color and the size that returns any shadow |
| `elevationTooltip`, `elevationFlyout`, `elevationDialog` | `elevation.tooltip`, `elevation.flyout`, `elevation.dialog` (the `$root` of each; CSS `--elevation-tooltip`) |
| `elevationTooltipSize`, `elevationFlyoutSize`, `elevationDialogSize` | `elevation.tooltip.size`, `elevation.flyout.size`, `elevation.dialog.size`, of the `delta` type |
| `elevationCardInteractive`, `elevationCardRest`, `Hover`, `Active`, `Focus`, `Disabled` | `elevation.card`, one interactive token whose value is `{ rest, hover, active, focus, disabled }`. In CSS the rest is `--elevation-card` and a state is `--elevation-card-<state>` |
| `elevationCardRestSize`, `HoverSize`, `ActiveSize`, `FocusSize`, `DisabledSize` | `elevation.card.deltas.rest` etc., the card's deltas (`InteractiveDeltaTokens`) |

### Behavior

- The shadows have the same layers, offsets, blurs, and opacities as before, from the same sizes.
- The color the shadows are cast in is a token, `elevation.color`, the rest of `color.neutral.stroke.strong` until it is set. The recipe read that
  stroke itself, so a system changed the shadow color only by changing the recipe.
- A shadow is written with its blur and spread, `0px 4px 8px 0px`, where a zero was left out. CSS reads them the same.
- The sizes are of the `delta` type, which a recipe reads, and are not in CSS, as in 0.14.

### Deprecated, the old name is the token

`elevationCardInteractive`, `elevationCardRestSize`..`elevationCardDisabledSize`, `elevationTooltip`, `elevationTooltipSize`, `elevationFlyout`,
`elevationFlyoutSize`, `elevationDialog`, and `elevationDialogSize` are exported from `reference/deprecated.ts`, each the token of the table above in
the library that Adaptive UI creates. `new Shadow(...)` makes a layer with `shadow()`, and the types `Shadow` and `ShadowValue` are the library's shadow layer and shadow.

Not exported, with what to use: the token of a state of the card (`elevationCardRest`, `Hover`, and so on: use `elevationCardInteractive.$value.rest`, or
`--elevation-card-<state>` in CSS), `elevationRecipe` (`elevationRecipes.elevationShadow`), `createTokenShadow`, and the recipe types.

## Appearance and density

The design unit, the corner radius, the stroke thickness (`appearance`), and the density (`density`) are tokens of a library, and
`createDensityLibrary()` is a library with both. The names, values, and the padding and gap that are calculated are the same as before (the parity
snapshot has the same pixels for every design unit, stroke thickness and adjustment), except that a padding or a gap is never less than none: a
negative adjustment made some negative in 0.14 (the text padding was `-4px` at `-1`), which CSS ignores, and they are `0`. The padding and the gap
are expressions of the units, the adjustment, and the design unit, so in CSS they are `calc()` of the custom properties.

| 0.14 | 1.0 |
| --- | --- |
| `designUnit` | `global.designUnit` |
| `cornerRadiusControl` | `shape.cornerRadius.default` |
| `cornerRadiusLayer` | `shape.cornerRadius.layer`. It was `density.layer.cornerRadius`, and is with the other appearance tokens, so its custom property is `--shape-cornerRadius-layer` |
| `strokeThickness`, `focusStrokeThickness` | `shape.strokeThickness.default`, `shape.strokeThickness.focus` |
| `densityAdjustmentUnits` | `density.adjustmentUnits` |
| `densityText`, `densityControl`, `densityControlList`, `densityLayer` | `density.text`, `.control`, `.controlList`, `.layer` |
| `densityControl.horizontalPadding` (and the other properties of the group) | `density.control.horizontal.padding`, `.horizontal.gap`, `.vertical.padding`, `.vertical.gap`, and `paddingUnits` and `gapUnits` of each |
| `new DensityPaddingAndGapTokenGroup(name, 3, 2, 2, 1, designUnit, border)` | `createDensity(name, { horizontalPadding: 3, ... }, designUnit, borderThickness)`, which gives the config of a density set at its name, to spread into the `density` tokens of a library, as the default sets are |
| `group.padding` (the `css` partial of the vertical and horizontal padding) | the vertical and horizontal padding, one each |

### Deprecated, the old name is the token

`designUnit`, `cornerRadiusControl`, `cornerRadiusLayer`, `strokeThickness`, `focusStrokeThickness`, `densityAdjustmentUnits`, and the four density
groups are exported from `reference/deprecated.ts`, each the token of the table above. A group is an object with the property names of the old
class (`horizontalPadding`, `verticalGapUnits`, ...), each the token of the library. `padding` and the class are not.

## Treatments and the rendering of styles

A style module is a **treatment**, a named set of style properties, see
[decision 0012](../../docs/decisions/0012-a-treatment-is-a-named-set-of-style-properties.md). A treatment is a token of the library, of the
`treatment` type, named by its path in the group of the tokens it styles, and extended and renamed as a token is, see
[decision 0015](../../docs/decisions/0015-a-treatment-is-a-token.md). `treatment({ treatments, properties })` makes its config, where
`treatments` are the ones it is composed of, by ref, and `properties` are applied after them; `treatmentAt(library, name)` reads it as a
`Treatment`, the plain data the renderer takes. A rule refers to a treatment by ref, or has one written in place. A value refers to a token by a ref of the library
(`refs<ReferenceLibraryTokens>().color.accent.fill.readable`), and in a set of values a ref to an interactive token is the token in that
state. Styles render to rules of CSS with `renderRules` and `renderStyleRules`, and `formatRules` writes them, without FAST and without a DOM
([decision 0011](../../docs/decisions/0011-styles-render-to-css-without-fast.md)). The styling is in `core/styles`, and its CSS output in
`core/styles/css`.

| 0.14 | 1.0 |
| --- | --- |
| `Styles` | a treatment token (`TreatmentToken`), read as a `Treatment` |
| `Styles.fromProperties(properties, name)` | `treatment({ properties })`, a token of the library, or `{ properties }` written in place in a rule |
| `Styles.compose(styles, properties, name)` | `treatment({ treatments: [refs], properties })`, where a ref is to a token, so a treatment that is a group is written with its `.$root` (`density.control.treatment.$root`) |
| `Styles.fromDeclaration(declaration)`, `styles.effectiveProperties` | `treatmentProperties(treatmentOrRule)` |
| `Styles.Shared`, the registry by name | the library: a treatment is a token, `treatmentAt(library, name)` and `libraryTreatments(library)` |
| `styles.properties = ...`, `appendComposed`, `clearComposed` | a library that extends the one of the treatment, with `treatment(...)`, or with `changeTreatment(library, ref, { treatments: steps, properties })`, whose steps replace, remove, or insert a treatment, and whose properties merge, where `null` removes one |
| `effectiveAdaptiveProperties` | `treatmentProperties`, with the keys that are a `StyleProperty` |
| `StyleDeclaration`, a rule's `styles` and `properties` | a rule's `treatments` and `properties` (`StyleRule`) |
| `StyleModuleTarget` | `StyleRuleTarget` |
| `StyleModuleEvaluateParameters` | `SelectorParameters` |
| `StyleValue` (a FAST token, an `InteractiveValues`, a `CSSDirective`, or a value) | `StyleValue` (a value of CSS or of a token type, or a ref) and `StyleValues` (one or an `InteractiveSet` of them) |
| `StylePropertiesMap`, `EffectiveStylePropertiesMap` | `Map<string, StyleValues>` |
| `Fill.backgroundAndForeground(fill, recipe)`, `Fill.backgroundAndForegroundBySet(fill, recipe)` | `{ backgroundFill: color.accent.fill.subtle, foregroundFill: color.accent.stroke.readable }`: the foreground is made on the fill, see below |
| `Fill.backgroundNonInteractive(token, disabled)`, `Fill.foregroundNonInteractive(token, disabled)` | `{ rest: token, disabled }`, a set that has only those states |
| `convertStylesToFocusState(styles)` | part of `renderStyleRules`, which applies the focus indicator in the focus state |
| `ElementStylesRenderer`, `new ElementStylesRenderer(styles).render(target, interactivity)` | `renderRules(treatmentProperties(treatment), { ...interactivity, ...target }, libraryTokenProperties(library, { context: color.context, contextStates: color.contextStates })).rules` |
| `ElementStylesRenderer.renderStyleRules(base, rules, anatomy)` | `renderStyleRules(rules, { tokens: libraryTokenProperties(library, { context: color.context, contextStates: color.contextStates }), treatments: libraryTreatments(library), structure, selectors, anatomyTreatments: referenceAnatomyTreatments })`, which returns the `rules` and the values on a fill they refer to (`onFills`) |
| `ElementStylesRenderer.disabledStyles`, `focusStateStyles`, `focusResetStyles` | the `anatomyTreatments` of `renderStyleRules` (`AnatomyTreatments`: `disabled`, `focusIndicator`, `focusReset`, refs to treatments) |
| the `...Styles` of `reference/modules.ts`, like `actionStyles` | the treatment tokens of the reference library, named by their path, like `treatments.actionControl`, see below |
| `StyleNameMapping`, a name to the name of its export | the name of a treatment is its path, and its name of 0.14 is a former name (`resolveTokenName`) |

The treatments of the reference system are named by two patterns, with the word in the path. The treatment of a set of tokens is the set's
`treatment`, beside its tokens; with variants, it is a group whose `$root` is the treatment and whose children are the variants, and a ref to
the group stands for the root in a rule, where it is read when it is rendered. The value of a treatment token keeps the refs it was given,
so a treatment it is composed of is a ref to the token, which `treatmentValueOf(token)` reads (the `$value` has them resolved), and the
local `Reference`, `TreatmentStyleValue`, `TreatmentOnFill` and `TreatmentStyleValues`, which were paths, are gone: a property is a `StyleValues`. The other treatments of a group are in its `treatments` group, and those composed across the groups are in the
`treatments` group of the root. The categories follow the tokens: `text` is `typography`, `shadow` is `elevation`, and `styles` is `treatments`.

| 0.14 | 1.0 |
| --- | --- |
| `shape.control`, `.layer`, `.round` | `shape.treatments.control`, `.layer`, `.round` |
| `density.text`, `.control`, `.control-list` (or `.item-container`), `.layer` | `density.text.treatment`, `density.control.treatment`, `density.controlList.treatment`, `density.layer.treatment` |
| `density.control-square`, `.autofill-outer`, `.autofill-inner` | `density.control.treatment.square`, `.autofillOuter`, `.autofillInner` |
| `text.type-ramp-base`, `-minus-1` … `-plus-6` | `typography.ramp.default.treatments.base`, `.minus1` … `.plus6` |
| `shadow.card`, `shadow.card-interactive`, `shadow.tooltip`, `.flyout`, `.dialog` | `elevation.card.treatment`, `elevation.card.treatment.interactive`, `elevation.tooltip.treatment`, … |
| `color.<palette>-<name>`, like `color.accent-fill-readable-control` | `color.<palette>.treatments.<name>`, like `color.accent.treatments.fillReadableControl` |
| `styles.<name>`, like `styles.action-control` | `treatments.<name>`, like `treatments.actionControl` |

A fill is the color context of what is on it (decisions [0013](../../docs/decisions/0013-a-value-on-a-fill-is-made-in-the-context-of-the-fill.md)
and [0030](../../docs/decisions/0030-a-fill-is-the-context-of-its-content.md)). A rule refers to a token, and a token that depends on the
color context is made in the context of each state of the fill it is on, as 0.14 made a foreground recipe over a background. The content of an
element, its foreground, is on the background fill of its own rule, so a foreground treatment follows the fill it is composed with: a critical
foreground on the accent fill is `{ backgroundFill: color.accent.fill.subtle, foregroundFill: color.critical.stroke.readable }`. The box of an
element (its background, borders, outline, shadow), and content without a fill of its own, are on the nearest fill of a part above it, in the
states of that part. The reference treatments have the pairs of 0.14: the readable stroke of the palette on the stealth and subtle fills, the
strong neutral stroke on the neutral fills and the interactive layer, and the end of the palette on the others, where black or white was. A pair
isn't a token: a rule refers to `--<token>-on-<fill>`, `renderStyleRules` returns the pairs of a component with its rules, and
`onFillCSS(library, pairs, { context: color.context, contextStates: color.contextStates })` writes their custom properties for a scope, beside
`toCSS`. `createReferenceLibrary()` is a library of the whole reference system, which the reference treatments refer to.

The value on a fill of the earlier 1.0 betas, `onFill(token, { fill, activeFollowsRest })`, `isOnFill`, `OnFillWithFill`, `resolveOnFills`,
`styleRulesOnFills`, `onFillsOf`, and `SerializableOnFill` with `serializeOnFill`, `deserializeOnFill` and `isSerializableOnFill`, are removed:
refer to the token. A part under a fill that named it, like `onFill(color.neutral.fill.subtle, { fill: color.neutral.fill.stealth })`, refers to
`color.neutral.fill.subtle`, and is on the fill of the part above it. `color.blackOrWhite` is removed: use the end of a palette. A pair is
`TokenOnFill`, `{ token, fill }`.

### Behavior

- The CSS refers to the custom properties the library writes: `--color-accent-fill-subtle` at rest (was `-rest`), `--color-focusStroke`
  (was `-value`), and `--color-accent-stroke-readable-on-color-accent-fill-subtle` (was `--color-accent-stroke-readable-on-accent-fill-subtle-rest`).
- A set has only the states that it has a value for (decision 0006), so a foreground of an element that isn't interactive, with a rest and a
  disabled, has no rules for the hover, the active, and the focus, which repeated the rest.
- A property set to a token — the value is the token, not a set that names states such as `{ rest: token }` — has the states of the part
  (decision [0031](../../docs/decisions/0031-a-part-presents-as-interactive-when-it-says-so.md)). The part presents as interactive when it,
  or a part it is in, says so. The component's omitted value is not interactive. Then the property has hover, active, and focus. Otherwise
  it has its rest, and its disabled when the component can be disabled. Hover, active, or focus named on a part that is not interactive
  warns, and those states are not written. `{ rest: token }` was the old way to hold a value off hover, and a part whose flag already says
  whether it is interactive can take the token bare. A `{ rest: token }` that does not depict the component stays: the rule between items,
  and a shadow whose disabled value would remove it.
  An `*Element` treatment (`foregroundStrongElement` and the others) names rest and disabled, so that paint depicts disabled without taking hover.
- The rules of the states are in the order rest, focus, hover, active, disabled. A state is written only when its selector selects that
  state. A pseudo-element, an exported part, and `*` have no selector for hover, active, or focus, so those states are not written, and a
  warning names them. The later state does not win.
- A value on a fill refers to `--<token>-on-<fill>`. The part that owns the fill sets that custom property in each state it has
  (`--<token>-on-<fill>: var(--<token>-on-<fill>-hover)` when it is hovered). What is on the fill changes with the fill, and has no selector
  for the owner's state.
- The `aui` CLI (package `@adaptive-web/adaptive-ui-cli`) renders with the reference library and needs no DOM. An anatomy written as JSON names its treatments in `treatments` (was
  `styles`), by their path, and a name of 0.14 still finds one, with a warning to update it; an unknown name is a warning. A property names
  a token by its path, and `<token>.rest` of an interactive token is its rest.
  A property is a name of a token or a value of CSS. A value on a fill written as data (`{ "token": ... }`) is reported and skipped: name the
  token, which is made on the fill it is on. With `--on-fills <file>`, the CLI writes the values on a fill of the styles it compiles as a JSON
  list of `SerializableTokenOnFill`, which the CSS of the tokens of each scope is written from: `onFillCSS(library,
  list.map(value => deserializeTokenOnFill(value)), { context: color.context, contextStates: color.contextStates })`.

### Deprecated, the old name is the new one

The 99 `...Styles` of `reference/modules.ts` are exported from `reference/deprecated.ts`, each the treatment of the reference library that it
was (`treatmentAt(library, name)`), and `StyleNameMapping` is the map of 0.14, to those names. `StyleModuleTarget` and `StyleModuleEvaluateParameters` are `StyleRuleTarget` and
`SelectorParameters`, and the type `Styles` is `Treatment`. `Styles.fromProperties(properties, name)` and `Styles.compose(treatments,
properties, name)` make a treatment. A rule's `styles` is not applied. An anatomy written as JSON may still name its treatments in `styles`, and those are read as its `treatments`, before the treatments it names there.

Not exported, with what to use: `Styles.Shared` (the library), `Styles.fromDeclaration` and `StyleDeclaration` (a rule),
`Fill` (a ref to the token, made on its fill), `convertStylesToFocusState`, and `ElementStylesRenderer` (`renderStyleRules`).

## Component documentation

Component documentation is a typed aggregate of slices (`Documentation` and its sections in `core/documentation`), separate from how a
platform maps semantic **parts** and **conditions** to selectors (`PlatformBinding` in `core/styles`). `StyleProfile` is the style-compile bundle
(structure plus binding plus rules), not the full doc; usage, narrative, and changelog stay in the documentation slices. Decision
[0022](../../docs/decisions/0022-component-documentation-layers.md) describes the layers and file conventions.

This is new in the 1.0 beta: 0.14 had no `Documentation` type. Author the structure and rules that name part and condition ids, and pass
`CssSelectors` only when rendering CSS (decision [0025](../../docs/decisions/0025-style-rules-address-parts.md)). `ComponentAnatomy` is the old
combined shape. Nothing builds it (decision [0026](../../docs/decisions/0026-legacy-anatomy-is-read-into-structure.md)). A JSON anatomy is read
into a structure, selectors, and rules by `jsonToStyleSheet`, and that is what the compiler renders.

| 0.14 / informal | 1.0 |
| --- | --- |
| prose and Storybook beside style code | `defineDocumentation({ ... })` and slice types (`Structure`, `Contract`, `UsageSection`, …) in `core/documentation` |
| “anatomy” as the whole component description | `Documentation` for the full doc; `Structure` for semantic parts and layout only; `ComponentAnatomy` is deprecated |
| selector strings co-located with part names | `CssSelectors` (`partSelectors`, `conditionSelectors`, `selfSelector`), only when rendering CSS; structure carries part **ids** only. `PlatformBinding` is the old name |
| ad hoc TypeScript for parts and attributes | `generateTypeScriptContractSource(structure, contract, options)` emits `*.contract.generated.ts` from `*.documentation.ts`; `typeScriptContractConvention` names exports and files |
| copy-pasted README sections | `renderMarkdown(documentation)` projects slices to Markdown |
| a contract repeated by each component of a kind | `include: [textInputDocumentation]` on `Contract` (see decision 0022); `resolveContract(contract)` is the whole contract, `ContractProperties` its properties by type, and the generated contract extends the included one |
| prose after the summary, on an interface or beside the definition | `remarks` on the identity (`Identity.remarks`), rendered by `renderMarkdown` and as the `@remarks` of the generated contract |
| a property that may have no value (an attribute that isn't set) | `optional: true` on a `ContractProperty` (`nullable` is the old name; `isNullableProperty` is `isOptionalProperty`). The TypeScript generator writes `T \| null` (`optionalProperties: "nullable"`, the default, a reflected attribute) or `name?: string` (`"optional"`, a property the caller may omit). See decision [0034](../../docs/decisions/0034-an-optional-property-is-written-for-its-platform.md) |
| the value a property has when the author omits it, copied onto the component | `default` on the `ContractProperty`. The generated interface writes `@defaultValue`, and `ButtonDefaults` is the value a binding applies with `applyContractDefaults` (see decision 0032). `defaultChecked` and `defaultValue` stay off the contract (decision 0022) |
| a condition for each contract property | A condition for each boolean and enumerated property, and no other (see decision 0022): `asCondition: false` on a `ContractProperty` leaves one out, `isConditionProperty(property)` tells, and `CssConditionSelectorsFor` types the selectors of the conditions only. `BindingConditionSelectorsFor` is the old name |
| a selector or generated part name for a part that is another component | No key in `partSelectors` or in the generated `Parts`. That component defines its own (see decision 0033). A slot is not a part id, so it has no key in either |

Recommended layout for a reference component (for example in components-foundation): `{component}.documentation.ts` exporting
`buttonDocumentation`, `{component}.selectors.ts` exporting `buttonSelectors`, and generated `{component}.contract.generated.ts` beside them. Adaptive UI
consumers import types and generators only; reference **instances** live in downstream packages.

`defineDocumentation` writes each omitted `label` from its id (`textField` is `Text Field`), on the record and on its properties, slots, enum
values, object fields, parts, and disambiguation entries. A reader uses `label`. `labelOf` is that same reading for a value that has not been defined.

A style rule names ids, not selectors (decision 0025):

| A selector on a target | Now |
| --- | --- |
| `part: anatomy.parts.label` (the selector) | `part: "label"`, and `CssSelectors.partSelectors.label` is the selector |
| `contextCondition` of one condition or several joined | `conditions: { checked: true }` or `conditions: { orientation: "horizontal" }`. `false` is the negation; CSS writes `:not(...)` |
| `partCondition` of a condition | `partConditions`, the same match on the part |
| a selector for “has no href”, or the interactive selector stuffed into `contextCondition` | `interactive: false` or `interactive: true` |
| `partCondition: ":hover"` while `stateOnContext` puts the state on the context | `partState: InteractiveState.hover` |
| `` `${anatomy.parts.control}::backdrop` `` | a part id (`backdrop`) whose CSS selector is `.control::backdrop` |
| `context` on one rule | the component's `selfSelector`. A rule does not name a different context |

| Task | 1.0 |
| --- | --- |
| Scan a package for `*.documentation.ts` and write sibling `*.contract.generated.ts` | `aui generate-contract-typescript <srcDir>` (`@adaptive-web/adaptive-ui-cli`); `aui generate-contract-typescript <srcDir> --check` writes nothing and fails when a file is missing, stale or has no documentation |
| Emit one module (explicit paths) | `generateTypeScriptContractSource(documentation, options)`, which returns the source. `optionalProperties: "optional"` writes a property that may have no value as `name?: string`; omitted, it is `name: string \| null`. `aui generate-contract-typescript <srcDir> --optional-properties optional` does the same for a folder |
| Regenerate foundation `*.contract.generated.ts` on build | `npm run generate:contract` in `packages/components-foundation` (runs `aui generate-contract-typescript` before `build`) |
| Project a documentation record to Markdown | `renderMarkdown(documentation)` writes the body, `generateMarkdownSource(documentation, options)` the whole file; `aui generate-markdown <srcDir>` writes sibling `*.documentation.generated.md`, and takes `--check` |
| `node --import tsx @adaptive-web/adaptive-ui/generate-typescript-contract` and `.../generate-markdown` | removed, with the single-file mode of both: use `aui generate-contract-typescript` and `aui generate-markdown`, which load the documentation modules with tsx themselves. They can import one another without an extension |

Contract **conditions** in the typed `Contract` slice are the source of condition ids for styles; structure lists parts only. Property kinds
(`ContractPropertyKind`) drive generated fields and docs tables.

## The token helpers of 0.14

The helpers that made a FAST token are removed, and the package doesn't depend on FAST (`@microsoft/fast-element`,
`@microsoft/fast-foundation`) any more. A token is a token of the library, made from its config, so they have no replacement of the name.

| 0.14 | 1.0 |
| --- | --- |
| `createTokenColor`, `createTokenPaint`, `createTokenDimension`, `createTokenNumber`, `createTokenFontFamily`, `createTokenFontSize`, `createTokenFontStyle`, `createTokenFontVariations`, `createTokenFontWeight`, `createTokenLineHeight` | a token in the config of a library, `{ $type: DesignToken.Type.Color, $value: ... }`, with a type of the library or of `AdaptiveDesignToken` |
| `createTokenNonCss`, `createTokenNumberNonStyling` | a token of a type whose converter is `false`, like `AdaptiveDesignToken.delta`, which isn't written to CSS |
| `createTokenRecipe`, `Recipe`, `RecipeOptional`, `RecipeEvaluate`, `RecipeEvaluateOptional` | a recipe of the library (`recipes()`), called with refs in the value of a token, and replaced with `override()` |
| `TypedDesignToken`, `TypedCSSDesignToken`, `createTyped` | a token of the library (`Library.Token`) |
| `DesignTokenMetadata` (`name`, `type`, `intendedFor`) | the name and the `$type` of a token of the library, and `intendedFor(...)` in its `$extensions` |
| `DesignTokenType` | `DesignToken.Type` of the library and `AdaptiveDesignToken` |
| `DesignTokenRegistry` | the library: its tokens by their path, `library.tokens` |
| `TokenGroup`, `InteractiveTokenGroup` | a group of the config, and an interactive token (`InteractiveToken<V>`) |
| `DesignTokenMultiValue` | a value of the token's type, like a shadow with more than one layer |
| `applyMixins`, `MakePropertyOptional`, `MakePropertyRequired` | none |

`InteractiveState` and `InteractiveValues` are still exported from the root, with `InteractiveSet` and `mapStates`.

## Experimental gradients

The gradient fills of the reference system are tokens in the library, still `@beta`, with the names they had. `experimentalColor` is
their config, which the reference library spreads into `color` (`ExperimentalLibraryTokens`).

| 0.14 | 1.0 |
| --- | --- |
| `gradientAngle`, `gradientStartShift`, `gradientEndShift` | `color.gradient.angle`, `.startShift`, `.endShift`, numbers, in CSS as before |
| `accentHueShiftGradientFillSubtleRest`, `accentToHighlightGradientFillSubtleRest` | `color.accentHueShiftGradient.fill.subtle`, `color.accentToHighlightGradient.fill.subtle`, tokens of the `paint` type, written as their `linear-gradient()` (CSS `--color-accentHueShiftGradient-fill-subtle`, was `...-subtle-rest`) |
| the recipes in the value of the tokens | `experimentalRecipes.hueShiftGradient` and `.twoPaletteGradient`, recipes of the library, which `override()` replaces |
| `accentHueShiftGradientFillSubtleElementStyles`, `accentToHighlightGradientFillSubtleElementStyles` | the treatments `color.accent.treatments.hueShiftGradientFillSubtleElement` and `.toHighlightGradientFillSubtleElement` |
| `createTokenPaint(name)` | a token of the `paint` type (`AdaptiveDesignToken.paint`, `PaintToken`), a color or a gradient |

### Behavior

- The gradients are made from the same palettes, delta, and angle. The start of the hue shift gradient shifts the other way (`startShift`
  is -15): 0.14 had 15, which shifted both ends the same way.
- The treatments have `color.neutral.fill.subtle` in the disabled state, which is its disabled fill; in 0.14 it was the rest of the subtle fill.

### Deprecated, the old name is the token

`gradientAngle`, `gradientStartShift`, `gradientEndShift`, `accentHueShiftGradientFillSubtleRest`, and `accentToHighlightGradientFillSubtleRest`
are exported from `reference/deprecated.ts`, each the token of the table above in the library that Adaptive UI creates, and the two
`...ElementStyles` are the treatments.

## The names of the tokens

The names a token had are kept on the token, and a name of 0.x or of 0.14 still finds its token, see
[decision 0014](../../docs/decisions/0014-a-names-history-is-kept-with-what-it-names.md).

| 0.14 | 1.0 |
| --- | --- |
| `TokenNameMapping[name]`, a table of the old names | `resolveTokenName(tokenNames(library), name)`, which gives the token's path and current `name`, the `state` of a name of a state, whether it was `renamed`, and its `$deprecated` |
| a new entry in the table for a rename | `formerNames("old.name")` in the `$extensions` of the renamed token or group, or `tokenMetadata({ intendedFor, formerNames })`; for a rename that follows a rule, `withFormerNames(config, path => names)` |

### Behavior

- A tool that stores names, like the designer, stores the `name` of the result when `renamed` is true, so the source gets updated.
- The `aui` CLI (`@adaptive-web/adaptive-ui-cli`) finds a token of an anatomy written as JSON by a name it had, and warns with the name to write instead. It warns for a
  deprecated token as well.
- A name of 0.x is the kebab case of the path, with or without the first group, and a name of 0.14 may end in a state or in `.value`.
  The names of the foregrounds on a fill (`...-on-...`) and of the recipes find no token: they aren't tokens any more.
- The reference tokens have the names they had, and the `./reference` entry is built.

## The `aui` CLI

The `aui` command is not published from `@adaptive-web/adaptive-ui` any more (decision [0021](../../docs/decisions/0021-the-aui-cli-is-its-own-package.md)).

| 0.14 / earlier 1.0 beta | 1.0 |
| --- | --- |
| `npm install @adaptive-web/adaptive-ui` and run `aui` | `npm install --save-dev @adaptive-web/adaptive-ui-cli` and run `aui` |
| Compile logic only via the CLI | `compileStyleRules` on the library, which gives the CSS and the values on a fill it refers to, or `compileStyleRulesToCss`, and `referenceCompileContext` from `@adaptive-web/adaptive-ui/reference` |
| a module that exports an anatomy | a module that exports the structure (`*Structure`), the CSS selectors (`*Selectors`), and the rules (`*StyleRules`): `aui compile-styles <glob> -c '*Selectors' --structure '*Structure' -s '*StyleRules'` |
| `compile-json-anatomy`, and a JSON file passed to `compile-styles` | still compiled, and deprecated. `jsonToStyleSheet` reads that JSON into a structure, selectors, and rules, and the same compiler renders them. Author those directly instead |

`compile-style` and `compile-styles` take `--selectors` and `--structure` instead of `--anatomy`. They load TypeScript: the command registers tsx, so the rules and the `--components` module can be `.ts` files in two packages, and one can import the other. A stylesheet is written beside its source file (`button.styles.rules.ts` writes `button.css` there). `--out-dir <dir>` writes every stylesheet into that directory instead. `compile-json-anatomy` and `--on-fills` still work; `--on-fills` writes the values on a fill that the compiled styles refer to, `{ token, fill }`. The theme appends those pairs to the CSS of the tokens with `onFillCSS`, as above.

## The custom types of the tokens

Adaptive UI needs design token library 0.4.0, which asks a library for the custom types of its tokens (`create()` and `extend()` throw for
a token whose type isn't registered). Each type has an `isEqual`, so a token that resolves again to an equal value keeps the one it had and a
subscriber isn't told of a change.

| 0.3.1 | 0.4.0 |
| --- | --- |
| `Library.create(config)` of tokens with the types of Adaptive UI | `Library.create(config, { types: adaptiveTokenTypes })` |
| `CSSPropertiesOptions` of the library | `CSSNameOptions` |

`adaptiveTokenTypes` registers the eleven custom types, with `isPlainEqual`, one structural test of plain data. A library of your own types
adds them: `{ types: { ...adaptiveTokenTypes, ...yours } }`.
