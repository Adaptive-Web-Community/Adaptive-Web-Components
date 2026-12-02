import { expect } from "chai";
import { formatColor, parseColor } from "../color.js";
import { InteractivePaintSet } from "../interactive-set.js";
import { createPaletteOkhsl } from "../palette-okhsl.js";
import { closestSwatchIndex, swatchAt } from "../palette.js";
import { endDeltaColorSet } from "./end-delta-color-set.js";

const palette = createPaletteOkhsl(parseColor("#336699")!);
const last = palette.swatches.length - 1;
const light = parseColor("#f0f0f0")!;
const dark = parseColor("#202020")!;
const middle = parseColor("#767676")!;

const format = (set: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(set).map(([state, color]) => [state, formatColor(color as never)]));

describe("endDeltaColorSet", (): void => {
    it("should be the end of the palette with the contrast, the light end first", (): void => {
        const result = endDeltaColorSet(palette, { rest: dark, hover: light, focus: middle }, 4.5, { rest: 0 });

        expect(formatColor(result.rest!)).to.equal(formatColor(swatchAt(palette, 0)));
        expect(formatColor(result.hover!)).to.equal(formatColor(swatchAt(palette, last)));
        expect(formatColor(result.focus!)).to.equal(formatColor(swatchAt(palette, 0)));
    });

    it("should move from the end by the delta of the state, or of the rest", (): void => {
        const result = endDeltaColorSet(palette, { rest: dark, hover: light, focus: dark }, 4.5, { rest: 1, hover: 2 });

        expect(formatColor(result.rest!)).to.equal(formatColor(swatchAt(palette, 1)));
        expect(formatColor(result.hover!)).to.equal(formatColor(swatchAt(palette, last - 2)));
        expect(formatColor(result.focus!)).to.equal(formatColor(swatchAt(palette, 1)));
    });

    it("should keep the active at the end of the rest when the rest and the hover are at the same end", (): void => {
        const references: InteractivePaintSet = { rest: middle, hover: middle, active: light };

        expect(formatColor(endDeltaColorSet(palette, references, 4.5, { rest: 0 }).active!)).to.equal(formatColor(swatchAt(palette, 0)));
        expect(formatColor(endDeltaColorSet(palette, { ...references, hover: light }, 4.5, { rest: 0 }).active!)).to.equal(
            formatColor(swatchAt(palette, last))
        );
    });

    it("should have the end with more contrast when neither end has the contrast", (): void => {
        const result = endDeltaColorSet(palette, { rest: middle }, 21, { rest: 0 });

        expect(formatColor(result.rest!)).to.equal(formatColor(swatchAt(palette, last)));
    });

    it("should be the disabled delta from the disabled reference, in the disabled palette", (): void => {
        const disabledPalette = createPaletteOkhsl(parseColor("#808080")!);
        const result = endDeltaColorSet(palette, { rest: dark, disabled: light }, 4.5, { rest: 0, disabled: 3 }, { disabledPalette });

        expect(formatColor(result.disabled!)).to.equal(formatColor(swatchAt(disabledPalette, closestSwatchIndex(palette, light) + 3)));
    });

    it("should have only the states that have a reference, and no disabled without a disabled delta", (): void => {
        const result = endDeltaColorSet(palette, { rest: dark, hover: null, disabled: light }, 4.5, { rest: 0 });

        expect(Object.keys(format(result))).to.deep.equal(["rest"]);
    });
});
