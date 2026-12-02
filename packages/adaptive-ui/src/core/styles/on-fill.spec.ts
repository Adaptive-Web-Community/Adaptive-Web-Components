import { adaptiveTokenTypes } from "../token-equality.js";
import { expect } from "chai";
import { DesignToken, hex, Library, pathOf, recipes, refs } from "design-token-library";
import { Color, formatColor } from "../color/color.js";
import { linearGradient } from "../color/gradient.js";
import { InteractiveSet } from "../interactive.js";
import { AdaptiveDesignToken, InteractiveToken } from "../token-types.js";
import {
    deserializeOnFill,
    isOnFill,
    isSerializableOnFill,
    onFill,
    onFillsOf,
    resolveOnFills,
    serializeOnFill,
    valueOnFill,
} from "./on-fill.js";
import { StyleValues } from "./properties.js";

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

describe("onFill", () => {
    it("should be the token and the fill as plain data", () => {
        expect(onFill(tokens.contrast)).to.deep.equal({ token: tokens.contrast });
        expect(onFill(tokens.contrast, { fill: tokens.fill.$root })).to.deep.equal({ token: tokens.contrast, fill: tokens.fill.$root });
    });

    it("should be told from the other values of a style property", () => {
        expect(isOnFill(onFill(tokens.contrast))).to.be.true;
        expect(isOnFill(tokens.contrast)).to.be.false;
        expect(isOnFill({ rest: tokens.contrast })).to.be.false;
        expect(isOnFill(hex("#000000"))).to.be.false;
        expect(isOnFill({ token: "contrast" })).to.be.false;
        expect(isOnFill("red")).to.be.false;
    });
});

describe("a value on a fill written as data", () => {
    it("should have the names of the token and the fill", () => {
        expect(serializeOnFill(onFill(tokens.contrast))).to.deep.equal({ token: "contrast" });
        expect(serializeOnFill(onFill(tokens.contrast, { fill: tokens.fill.$root }))).to.deep.equal({ token: "contrast", fill: "fill.$root" });
    });

    it("should be read as refs to the tokens it names", () => {
        const value = deserializeOnFill({ token: "fill.interactive", fill: "fill.$root" });

        expect(pathOf(value.token)).to.deep.equal(["fill", "interactive"]);
        expect(pathOf(value.fill)).to.deep.equal(["fill", "$root"]);
        expect(deserializeOnFill({ token: "contrast" })).to.have.keys("token");
    });

    it("should make the same value when it is read back", () => {
        const value = deserializeOnFill(serializeOnFill({ token: tokens.contrast, fill: tokens.fill.interactive }));

        expect(formatSet(valueOnFill(create(), value, context))).to.deep.equal(
            formatSet(valueOnFill(create(), { token: tokens.contrast, fill: tokens.fill.interactive }, context))
        );
    });

    it("should be told from a name and the other values written as data", () => {
        expect(isSerializableOnFill({ token: "contrast" })).to.be.true;
        expect(isSerializableOnFill("contrast")).to.be.false;
        expect(isSerializableOnFill({ token: tokens.contrast })).to.be.false;
        expect(isSerializableOnFill(null)).to.be.false;
    });
});

describe("resolveOnFills", () => {
    it("should put a value on a fill on the background fill", () => {
        const properties = resolveOnFills([
            ["backgroundFill", tokens.fill.interactive],
            ["foregroundFill", onFill(tokens.contrast)],
        ]);

        expect(properties.get("foregroundFill")).to.deep.equal({ token: tokens.contrast, fill: tokens.fill.interactive });
    });

    it("should put a value on a fill on the background fill that comes after it", () => {
        const properties = resolveOnFills([
            ["foregroundFill", onFill(tokens.contrast)],
            ["backgroundFill", tokens.fill.$root],
        ]);

        expect(properties.get("foregroundFill")).to.deep.equal({ token: tokens.contrast, fill: tokens.fill.$root });
    });

    it("should keep a fill that is given", () => {
        const value = onFill(tokens.contrast, { fill: tokens.fill.$root });
        const properties = resolveOnFills([
            ["backgroundFill", tokens.fill.interactive],
            ["foregroundFill", value],
        ]);

        expect(properties.get("foregroundFill")).to.equal(value);
    });

    it("should be the token itself, in the context, without a background fill", () => {
        const properties = resolveOnFills([["foregroundFill", onFill(tokens.contrast)]]);

        expect(properties.get("foregroundFill")).to.equal(tokens.contrast);
    });

    it("should not pair a value with a background fill that isn't a token", () => {
        expect(() => resolveOnFills([["backgroundFill", "red"], ["foregroundFill", onFill(tokens.contrast)]])).to.throw(
            "The foregroundFill is on the background fill, which isn't a token"
        );
        expect(() => resolveOnFills([["backgroundFill", { rest: tokens.fill.$root }], ["foregroundFill", onFill(tokens.contrast)]])).to.throw();
    });

    it("should keep the other values", () => {
        const values: [string, StyleValues][] = [
            ["backgroundFill", tokens.fill.interactive],
            ["opacity", 0.5],
        ];

        expect([...resolveOnFills(values)]).to.deep.equal(values);
    });
});

describe("onFillsOf", () => {
    it("should be the values on a fill, with their fills", () => {
        expect(
            onFillsOf([
                ["backgroundFill", tokens.fill.interactive],
                ["foregroundFill", onFill(tokens.contrast)],
                ["borderFillTop", onFill(tokens.stroke, { fill: tokens.fill.$root })],
                ["opacity", 0.5],
            ])
        ).to.deep.equal([
            { token: tokens.contrast, fill: tokens.fill.interactive },
            { token: tokens.stroke, fill: tokens.fill.$root },
        ]);
    });

    it("should leave out one that is the token itself", () => {
        expect(onFillsOf([["foregroundFill", onFill(tokens.contrast)]])).to.deep.equal([]);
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
