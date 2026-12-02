import { adaptiveTokenTypes } from "../token-equality.js";
import { expect } from "chai";
import { DesignToken, hex, Library, pathOf, recipes, refs } from "design-token-library";
import { Color, formatColor } from "../color/color.js";
import { linearGradient } from "../color/gradient.js";
import { InteractiveSet } from "../interactive.js";
import { AdaptiveDesignToken, InteractiveToken } from "../token-types.js";
import { deserializeTokenOnFill, serializeTokenOnFill, valueOnFill } from "./on-fill.js";

interface Tokens {
    context: DesignToken.Color;
    contextStates: InteractiveToken<Color>;
    // Black or white for the context, and a set that is the context at rest and its inverse on hover, both relative to the context.
    contrast: DesignToken.Color;
    stroke: InteractiveToken<Color>;
    // Black or white for the rest of the context, in every state that the context has: a recipe that decides across the states.
    acrossStates: InteractiveToken<Color>;
    fill: {
        $root: DesignToken.Color;
        interactive: InteractiveToken<Color>;
    };
}

const isDark = (color: Color) => Number(color.components[0]) < 0.5;
const testRecipes = recipes({
    contrast: (context: Color): Color => (isDark(context) ? hex("#ffffff") : hex("#000000")),
    stroke: (context: Color): InteractiveSet<Color> => ({
        rest: context,
        hover: isDark(context) ? hex("#ffffff") : hex("#000000"),
        disabled: hex("#c0c0c0"),
    }),
    acrossStates: (contexts: InteractiveSet<Color>): InteractiveSet<Color> => {
        const color = isDark(contexts.rest!) ? hex("#ffffff") : hex("#000000");
        return Object.fromEntries(Object.keys(contexts).map(state => [state, color]));
    },
});

const tokens = refs<Tokens>();
const create = () =>
    Library.create<Tokens>({
        context: { $type: DesignToken.Type.Color, $value: hex("#ffffff") },
        contextStates: { $type: AdaptiveDesignToken.interactive, $value: { rest: tokens.context, disabled: tokens.context } },
        contrast: { $type: DesignToken.Type.Color, $value: testRecipes.contrast(tokens.context) },
        stroke: { $type: AdaptiveDesignToken.interactive, $value: testRecipes.stroke(tokens.context) },
        acrossStates: { $type: AdaptiveDesignToken.interactive, $value: testRecipes.acrossStates(tokens.contextStates) },
        fill: {
            $root: { $type: DesignToken.Type.Color, $value: hex("#202020") },
            interactive: {
                $type: AdaptiveDesignToken.interactive,
                $value: { rest: hex("#202020"), hover: hex("#e0e0e0"), active: hex("#303030"), disabled: hex("#808080") },
            },
        },
    }, { types: adaptiveTokenTypes });

const context = { context: tokens.context, contextStates: tokens.contextStates };

const formatSet = (set: InteractiveSet<unknown>) =>
    Object.fromEntries(Object.entries(set).map(([state, color]) => [state, color === null ? null : formatColor(color as Color)]));

describe("serializeTokenOnFill", () => {
    it("should be the names of the token and the fill, which deserializeTokenOnFill reads back as refs", () => {
        const value = { token: tokens.contrast, fill: tokens.fill.interactive };

        expect(serializeTokenOnFill(value)).to.deep.equal({ token: "contrast", fill: "fill.interactive" });
        const read = deserializeTokenOnFill(serializeTokenOnFill(value));
        expect([pathOf(read.token), pathOf(read.fill)]).to.deep.equal([["contrast"], ["fill", "interactive"]]);
    });
});

describe("valueOnFill", () => {
    it("should be the token in the context of each state of the fill", () => {
        const value = valueOnFill(create(), { token: tokens.contrast, fill: tokens.fill.interactive }, context);

        expect(formatSet(value)).to.deep.equal({ rest: "#ffffff", hover: "#000000", active: "#ffffff", disabled: "#000000" });
    });

    it("should be the rest of an interactive token, and its disabled in the disabled state", () => {
        const value = valueOnFill(create(), { token: tokens.stroke, fill: tokens.fill.interactive }, context);

        expect(formatSet(value)).to.deep.equal({ rest: "#202020", hover: "#e0e0e0", active: "#303030", disabled: "#c0c0c0" });
    });

    it("should be the rest only, on a fill that is a color", () => {
        const value = valueOnFill(create(), { token: tokens.contrast, fill: tokens.fill.$root }, context);

        expect(formatSet(value)).to.deep.equal({ rest: "#ffffff" });
    });

    it("should not have a state that the fill doesn't have, and clear one that it clears", () => {
        const library = create();
        library.tokens.fill.interactive.set({ rest: hex("#202020"), hover: null });

        expect(formatSet(valueOnFill(library, { token: tokens.contrast, fill: tokens.fill.interactive }, context))).to.deep.equal({
            rest: "#ffffff",
            hover: null,
        });
    });

    it("should follow the fill and the token", () => {
        const library = create();
        const value = () => formatSet(valueOnFill(library, { token: tokens.contrast, fill: tokens.fill.$root }, context));

        library.tokens.fill.$root.set(hex("#f0f0f0"));
        expect(value()).to.deep.equal({ rest: "#000000" });
    });

    it("should not change the context of the library", () => {
        const library = create();
        valueOnFill(library, { token: tokens.contrast, fill: tokens.fill.interactive }, context);

        expect(formatColor(library.tokens.context.$value)).to.equal("#ffffff");
        expect(formatColor(library.tokens.contrast.$value)).to.equal("#000000");
    });

    it("should make a token that depends on the context in each state once, with the states of the fill", () => {
        const value = valueOnFill(create(), { token: tokens.acrossStates, fill: tokens.fill.interactive }, context);

        expect(formatSet(value)).to.deep.equal({ rest: "#ffffff", hover: "#ffffff", active: "#ffffff", disabled: "#ffffff" });
    });

    it("should have the states of the fill, as the recipe gives them, and clear one that the fill clears", () => {
        const library = create();
        library.tokens.fill.interactive.set({ rest: hex("#e0e0e0"), hover: null });

        expect(formatSet(valueOnFill(library, { token: tokens.acrossStates, fill: tokens.fill.interactive }, context))).to.deep.equal({
            rest: "#000000",
            hover: null,
        });
        expect(formatSet(valueOnFill(library, { token: tokens.acrossStates, fill: tokens.fill.$root }, context))).to.deep.equal({
            rest: "#ffffff",
        });
    });

    it("should not change the context in each state of the library", () => {
        const library = create();
        valueOnFill(library, { token: tokens.acrossStates, fill: tokens.fill.interactive }, context);

        expect(formatSet(library.tokens.acrossStates.$value)).to.deep.equal({ rest: "#000000", disabled: "#000000" });
    });

    it("should not make a value in the context of a gradient", () => {
        const library = create();
        const gradient = linearGradient([
            { color: hex("#000000"), position: { value: 0, unit: "%" } },
            { color: hex("#ffffff"), position: { value: 100, unit: "%" } },
        ]);
        // A gradient isn't a color, which the context is, so it is given as the value of the fill on purpose.
        library.tokens.fill.interactive.set({ rest: gradient as unknown as Color });

        expect(() => valueOnFill(library, { token: tokens.contrast, fill: tokens.fill.interactive }, context)).to.throw(
            "The rest of fill.interactive is a gradient, which can't be the context of contrast"
        );
    });
});
