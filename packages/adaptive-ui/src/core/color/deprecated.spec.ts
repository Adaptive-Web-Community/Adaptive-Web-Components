import { expect } from "chai";
import {
    _black,
    _white,
    blackOrWhiteByContrast,
    blackOrWhiteByContrastSet,
    Color,
    ConicGradient,
    contrastAndDeltaSwatchSet,
    contrastSwatch,
    conditionalSwatchSet,
    deltaSwatch,
    deltaSwatchSet,
    idealColorDeltaSwatchSet,
    interactiveSwatchSetAsOverlay,
    LinearGradient,
    luminanceSwatch,
    PaletteDirectionValue,
    PaletteOkhsl,
    RadialGradient,
    resolvePaletteDirection,
    swatchAsOverlay,
} from "./deprecated.js";
import { formatColor, isTransparent, parseColor, rgbColor, withAlpha } from "./color.js";
import { conicGradient, GradientStop, linearGradient, radialGradient } from "./gradient.js";
import { createPaletteOkhsl } from "./palette-okhsl.js";
import { InteractivePaintSet } from "./interactive-set.js";
import { PaletteDirection } from "./palette.js";
import { contrastAndDeltaColorSet } from "./recipes/contrast-and-delta-color-set.js";
import { contrastColor } from "./recipes/contrast-color.js";
import { deltaColor } from "./recipes/delta-color.js";
import { deltaColorSet } from "./recipes/delta-color-set.js";
import { idealColorDeltaSet } from "./recipes/ideal-color-delta-set.js";
import { black, transparent, white } from "./utilities/color-constants.js";
import { conditionalColorSet } from "./utilities/conditional.js";
import { contrast } from "./utilities/relative-luminance.js";
import { luminanceColor } from "./utilities/luminance-color.js";
import { asOverlay, colorAsOverlay, colorSetAsOverlay } from "./utilities/opacity.js";

const palette = createPaletteOkhsl("#336699");
const other = createPaletteOkhsl("#d83b01");
const reference = palette.swatches[10];
const stops: GradientStop[] = [
    { color: rgbColor(1, 0, 0), position: { value: 0, unit: "%" } },
    { color: rgbColor(0, 0, 1), position: { value: 1, unit: "%" } },
];

describe("deprecated names", () => {
    describe("that are renamed", () => {
        it("should be what they were renamed to", () => {
            expect(_black).to.equal(black);
            expect(_white).to.equal(white);
            expect(luminanceSwatch).to.equal(luminanceColor);
            expect(swatchAsOverlay).to.equal(colorAsOverlay);
            expect(interactiveSwatchSetAsOverlay).to.equal(colorSetAsOverlay);
            expect(conditionalSwatchSet).to.equal(conditionalColorSet);
            expect(deltaSwatch).to.equal(deltaColor);
            expect(contrastSwatch).to.equal(contrastColor);
            expect(PaletteDirectionValue).to.equal(PaletteDirection);
        });
    });

    describe("resolvePaletteDirection", () => {
        it("should return a direction as is, and call a function", () => {
            expect(resolvePaletteDirection(PaletteDirection.darker)).to.equal(1);
            expect(resolvePaletteDirection(() => PaletteDirection.lighter)).to.equal(-1);
        });
    });

    describe("recipes with the deltas as arguments", () => {
        const darker = PaletteDirection.darker;
        const deltas = { rest: 0, hover: 1, active: 2, focus: 3, disabled: 4 };

        it("deltaSwatchSet should be deltaColorSet", () => {
            expect(deltaSwatchSet(palette, reference, 0, 1, 2, 3, 4, other, darker, true)).to.deep.equal(
                deltaColorSet(palette, reference, deltas, { disabledPalette: other, direction: darker, zeroAsTransparent: true })
            );
        });

        it("deltaSwatchSet should default what is not given", () => {
            expect(deltaSwatchSet(palette, reference, 2, 3, 4, 5)).to.deep.equal(
                deltaColorSet(palette, reference, { rest: 2, hover: 3, active: 4, focus: 5, disabled: 2 })
            );
            expect(deltaSwatchSet(palette, reference, 2, 3, 4, 5, 6, undefined, undefined, undefined)).to.deep.equal(
                deltaColorSet(palette, reference, { rest: 2, hover: 3, active: 4, focus: 5, disabled: 6 })
            );
        });

        it("should take a direction that is a function", () => {
            expect(deltaSwatchSet(palette, reference, 1, 2, 3, 4, 5, palette, () => darker)).to.deep.equal(
                deltaColorSet(palette, reference, { rest: 1, hover: 2, active: 3, focus: 4, disabled: 5 }, { direction: darker })
            );
        });

        it("contrastAndDeltaSwatchSet should be contrastAndDeltaColorSet", () => {
            expect(contrastAndDeltaSwatchSet(palette, white, 3, 0, 1, 2, 3, 1, other, darker, true)).to.deep.equal(
                contrastAndDeltaColorSet(
                    palette,
                    white,
                    3,
                    { rest: 0, hover: 1, active: 2, focus: 3, disabled: 1 },
                    { disabledPalette: other, direction: darker, zeroAsTransparent: true }
                )
            );
            expect(contrastAndDeltaSwatchSet(palette, white, 3, 0, 1, 2, 3, 1)).to.deep.equal(
                contrastAndDeltaColorSet(palette, white, 3, { rest: 0, hover: 1, active: 2, focus: 3, disabled: 1 })
            );
        });

        it("idealColorDeltaSwatchSet should be idealColorDeltaSet", () => {
            expect(idealColorDeltaSwatchSet(palette, white, 4.5, palette.source, 0, 6, -4, 0, 1, other, darker)).to.deep.equal(
                idealColorDeltaSet(
                    palette,
                    white,
                    4.5,
                    palette.source,
                    { rest: 0, hover: 6, active: -4, focus: 0, disabled: 1 },
                    { disabledPalette: other, direction: darker }
                )
            );
            expect(idealColorDeltaSwatchSet(palette, white, 4.5, palette.source, 0, 6, -4, 0, 1)).to.deep.equal(
                idealColorDeltaSet(palette, white, 4.5, palette.source, { rest: 0, hover: 6, active: -4, focus: 0, disabled: 1 })
            );
        });
    });

    describe("Color", () => {
        it("should have the functions that were static", () => {
            expect(Color.parse("#336699")).to.deep.equal(parseColor("#336699"));
            expect(Color.fromRgb(0.2, 0.4, 0.6, 0.5)).to.deep.equal(rgbColor(0.2, 0.4, 0.6, 0.5));
            expect(Color.from({ r: 0.2, g: 0.4, b: 0.6 })).to.deep.equal(rgbColor(0.2, 0.4, 0.6));
            expect(Color.from({ r: 0.2, g: 0.4, b: 0.6, alpha: 0.5 })).to.deep.equal(rgbColor(0.2, 0.4, 0.6, 0.5));
            expect(Color.transparent).to.equal(transparent);
            expect(Color.isTransparent(transparent)).to.be.true;
            expect(Color.isTransparent(white)).to.be.false;
            expect(Color.asOverlay(white, black)).to.deep.equal(asOverlay(white, black));
            expect(Color.unsafeOpacity(white, 0.5)).to.deep.equal(withAlpha(white, 0.5));
        });

        it("should be usable as the type of a color", () => {
            const color: Color = Color.fromRgb(1, 0, 0);

            expect(formatColor(color)).to.equal("#ff0000");
            expect(isTransparent(color)).to.be.false;
        });
    });

    describe("palettes", () => {
        it("should be created with from", () => {
            expect(PaletteOkhsl.from("#336699", { stepCount: 20 })).to.deep.equal(createPaletteOkhsl("#336699", { stepCount: 20 }));
        });
    });

    describe("gradients", () => {
        it("should be created with new", () => {
            expect(new LinearGradient(stops, 45)).to.deep.equal(linearGradient(stops, 45));
            expect(new LinearGradient(stops)).to.deep.equal(linearGradient(stops));
            expect(new RadialGradient(stops)).to.deep.equal(radialGradient(stops));
            expect(
                new ConicGradient(
                    [
                        { color: rgbColor(1, 0, 0), position: { value: 0, unit: "deg" } },
                        { color: rgbColor(0, 0, 1), position: { value: 90, unit: "deg" } },
                    ],
                    10
                )
            ).to.deep.equal(
                conicGradient(
                    [
                        { color: rgbColor(1, 0, 0), position: { value: 0, unit: "deg" } },
                        { color: rgbColor(0, 0, 1), position: { value: 90, unit: "deg" } },
                    ],
                    10
                )
            );
        });

        it("should have the same rules as the functions", () => {
            expect(() => new LinearGradient([stops[0]])).to.throw("A Gradient must have at least two stops");
        });

        it("should be usable as the type of a gradient", () => {
            const gradient: LinearGradient = new LinearGradient(stops, 45);

            expect(gradient.type).to.equal("linear");
            expect(gradient.angle).to.equal(45);
        });
    });
});

const middleGrey = parseColor("#808080")!;

describe("blackOrWhiteByContrast", (): void => {
    it("should return black when the reference is white and defaulting to white", (): void => {
        const small = blackOrWhiteByContrast(white, 4.5, false);
        const large = blackOrWhiteByContrast(white, 3, false);

        expect(small).to.equal(black);
        expect(large).to.equal(black);
    });

    it("should return white when the reference is black and defaulting to black", (): void => {
        expect(blackOrWhiteByContrast(black, 4.5, true)).to.equal(white);
        expect(blackOrWhiteByContrast(black, 3, true)).to.equal(white);
    });

    it("should return black when default if either pass", (): void => {
        const result = blackOrWhiteByContrast(middleGrey, 3, true);

        expect(result).to.equal(black);
    });

    it("should return white when default if either pass", (): void => {
        const result = blackOrWhiteByContrast(middleGrey, 3, false);

        expect(result).to.equal(white);
    });

    it("should return highest contrast when neither black nor white pass", (): void => {
        const resultDefaultWhite = blackOrWhiteByContrast(middleGrey, 7, false);
        const resultDefaultBlack = blackOrWhiteByContrast(middleGrey, 7, true);

        expect(resultDefaultWhite).to.equal(black);
        expect(resultDefaultBlack).to.equal(black);
    });

    it("should return white when it has the highest contrast and neither pass", (): void => {
        const darkGrey = parseColor("#404040")!;
        const unreachable = 100;

        expect(blackOrWhiteByContrast(darkGrey, unreachable, false)).to.equal(white);
        expect(blackOrWhiteByContrast(darkGrey, unreachable, true)).to.equal(white);
    });

    it("should only return the exact black or white colors", (): void => {
        const result = blackOrWhiteByContrast(middleGrey, 3, true);

        expect(result).to.equal(black);
    });

    it("should meet the minimum contrast when possible", (): void => {
        ["#000000", "#333333", "#808080", "#cccccc", "#ffffff", "#0078D4"].forEach(hex => {
            const color = parseColor(hex)!;

            [3, 4.5].forEach(minContrast => {
                [true, false].forEach(defaultBlack => {
                    const result = blackOrWhiteByContrast(color, minContrast, defaultBlack);
                    const best = Math.max(contrast(color, black), contrast(color, white));

                    expect(contrast(color, result), `${hex} ${minContrast} ${defaultBlack}`).to.be.gte(
                        Math.min(minContrast, best)
                    );
                });
            });
        });
    });
});

const lightBackground = parseColor("#f0f0f0")!;
const darkBackground = parseColor("#202020")!;

describe("blackOrWhiteByContrastSet", (): void => {
    it("should choose black or white for each state", (): void => {
        const set: InteractivePaintSet = {
            rest: lightBackground,
            hover: darkBackground,
            active: lightBackground,
            focus: darkBackground,
            disabled: lightBackground,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.rest).to.equal(black);
        expect(result.hover).to.equal(white);
        expect(result.focus).to.equal(white);
    });

    it("should apply 30% opacity to the disabled state", (): void => {
        const set: InteractivePaintSet = {
            rest: lightBackground,
            hover: lightBackground,
            active: lightBackground,
            focus: lightBackground,
            disabled: lightBackground,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.disabled).to.deep.equal(withAlpha(black, 0.3));
        expect(result.disabled).not.to.equal(black);
    });

    it("should return null for any state without a reference", (): void => {
        const set: InteractivePaintSet = {
            rest: lightBackground,
            hover: null,
            active: null,
            focus: null,
            disabled: null,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.rest).to.equal(black);
        expect(result.hover).to.be.null;
        expect(result.active).to.be.null;
        expect(result.focus).to.be.null;
        expect(result.disabled).to.be.null;
    });

    it("should use the rest color for active when rest and hover match, regardless of the active reference", (): void => {
        const set: InteractivePaintSet = {
            rest: lightBackground,
            hover: lightBackground,
            // Black would have the best contrast on a light background, but white is not chosen for active.
            active: darkBackground,
            focus: lightBackground,
            disabled: lightBackground,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.rest).to.equal(black);
        expect(result.hover).to.equal(black);
        expect(result.active).to.equal(black);
    });

    it("should calculate active independently when rest and hover differ", (): void => {
        const set: InteractivePaintSet = {
            rest: lightBackground,
            hover: darkBackground,
            active: darkBackground,
            focus: lightBackground,
            disabled: lightBackground,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.active).to.equal(white);
    });

    it("should calculate active when rest or hover is missing", (): void => {
        const set: InteractivePaintSet = {
            rest: null,
            hover: lightBackground,
            active: darkBackground,
            focus: lightBackground,
            disabled: lightBackground,
        };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result.rest).to.be.null;
        expect(result.active).to.equal(white);
    });

    it("should not have a state that the set doesn't have, and have null for one that was cleared", (): void => {
        const set: InteractivePaintSet = { rest: lightBackground, active: darkBackground, focus: null };
        const result = blackOrWhiteByContrastSet(set, 4.5, false);

        expect(result).to.deep.equal({ rest: black, active: white, focus: null });
        expect("hover" in result).to.be.false;
        expect("disabled" in result).to.be.false;
    });

    it("should use the default color when both pass", (): void => {
        const set: InteractivePaintSet = {
            rest: middleGrey,
            hover: middleGrey,
            active: middleGrey,
            focus: middleGrey,
            disabled: middleGrey,
        };

        expect(blackOrWhiteByContrastSet(set, 3, false).rest).to.equal(white);
        expect(blackOrWhiteByContrastSet(set, 3, true).rest).to.equal(black);
    });
});
