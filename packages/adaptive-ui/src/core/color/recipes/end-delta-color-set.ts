import { InteractiveSet, InteractiveState } from "../../interactive.js";
import { Color } from "../color.js";
import { ColorSetOptions, InteractiveColorSet, InteractivePaintSet } from "../interactive-set.js";
import { closestSwatchIndex, Palette, swatchAt } from "../palette.js";
import { directionByIsDark } from "../utilities/direction-by-is-dark.js";
import { contrast } from "../utilities/relative-luminance.js";

const light = 0;
const dark = 1;
type End = typeof light | typeof dark;

/**
 * Gets an interactive set of Colors at an end of the palette, the light or the dark end, whichever has the minimum contrast from the
 * reference of each state, moved in from the end by the deltas.
 *
 * @remarks
 * A palette is white at its light end and black at its dark end, so with a delta of zero the color is black or white. The light end is
 * taken when both have the contrast, and the one with more contrast when neither has it.
 *
 * The active state is at the end of the rest when the rest and the hover are at the same end, even if it doesn't have the contrast there,
 * so the color doesn't flip from one end to the other on press where the active reference is just over the line.
 *
 * The disabled state is the disabled delta from the reference, in the disabled palette, as in the other recipes.
 *
 * @param palette - The Palette used to find the Colors
 * @param references - The reference color of each state, like the context in each state of a fill
 * @param minContrast - The minimum contrast from the reference of each state
 * @param deltas - The steps in from the end. A state that has no delta has the delta of the rest, and the disabled state has a color only if
 * it has a delta.
 * @param options - The palette for the disabled color, and the direction the disabled delta moves on it (defaults to
 * {@link directionByIsDark} based on the disabled reference)
 * @returns The interactive set of Colors, for the states that the references have
 *
 * @public
 */
export function endDeltaColorSet(
    palette: Palette,
    references: InteractivePaintSet,
    minContrast: number,
    deltas: InteractiveSet<number>,
    options: Omit<ColorSetOptions, "zeroAsTransparent"> = {}
): InteractiveColorSet {
    const { disabledPalette = palette } = options;
    const last = palette.swatches.length - 1;
    const deltaOf = (state: InteractiveState) => deltas[state] ?? deltas.rest ?? 0;
    const atEnd = (end: End, delta: number): Color => swatchAt(palette, end === light ? delta : last - delta);

    const endFor = (state: InteractiveState): End | undefined => {
        const reference = references[state];
        if (reference === undefined || reference === null) {
            return undefined;
        }
        const delta = deltaOf(state);
        const lightContrast = contrast(reference, atEnd(light, delta));
        const darkContrast = contrast(reference, atEnd(dark, delta));
        return lightContrast >= minContrast ? light : darkContrast >= minContrast ? dark : lightContrast >= darkContrast ? light : dark;
    };

    const restEnd = endFor(InteractiveState.rest);
    const hoverEnd = endFor(InteractiveState.hover);
    const activeFollowsRest = restEnd !== undefined && restEnd === hoverEnd;

    const result: InteractiveColorSet = {};
    for (const state of Object.values(InteractiveState)) {
        const reference = references[state];
        if (reference === undefined || reference === null) {
            continue;
        }
        if (state === InteractiveState.disabled) {
            if (deltas.disabled !== undefined && deltas.disabled !== null) {
                const direction = options.direction ?? directionByIsDark(reference);
                result.disabled = swatchAt(disabledPalette, closestSwatchIndex(palette, reference) + direction * deltas.disabled);
            }
            continue;
        }
        const end = state === InteractiveState.active && activeFollowsRest ? restEnd : endFor(state);
        result[state] = atEnd(end!, deltaOf(state));
    }
    return result;
}
