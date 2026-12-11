import { adaptiveTokenTypes } from "../../token-equality.js";
import { expect } from "chai";
import { DesignToken, hex, Library, px, recipes, refs, toCSS } from "design-token-library";
import { formatColor } from "../../color/color.js";
import { InteractiveState } from "../../interactive.js";
import { shadow } from "../../shadow/shadow.js";
import { adaptiveConverters } from "../../token-css.js";
import { AdaptiveDesignToken, InteractiveToken } from "../../token-types.js";
import { StyleValues } from "../properties.js";
import { CssRule, formatRules, libraryTokenProperties, onFillCSS, renderRules } from "./rules.js";
import { Interactivity } from "./selectors.js";
import { SelectorParameters } from "./selector.js";

interface Tokens {
    fill: {
        $root: DesignToken.Color;
        interactive: InteractiveToken<DesignToken.Values.Color>;
        hoverOnly: InteractiveToken<DesignToken.Values.Color>;
    };
    radius: DesignToken.Dimension;
}

const tokens = refs<Tokens>();
const library = Library.create<Tokens>({
    fill: {
        $root: { $type: DesignToken.Type.Color, $value: hex("#808080") },
        interactive: {
            $type: AdaptiveDesignToken.interactive,
            $value: { rest: hex("#808080"), hover: hex("#707070"), active: hex("#909090"), disabled: hex("#c0c0c0") },
        },
        hoverOnly: { $type: AdaptiveDesignToken.interactive, $value: { hover: hex("#707070") } },
    },
    radius: { $type: DesignToken.Type.Dimension, $value: px(4) },
}, { types: adaptiveTokenTypes });
const resolve = libraryTokenProperties(library);

const render = (properties: Record<string, StyleValues>, params: SelectorParameters = {}): CssRule[] =>
    renderRules(Object.entries(properties), params, resolve).rules;

describe("renderRules", () => {
    it("should write a value of CSS at rest, on the host by default", () => {
        expect(render({ cursor: "pointer", opacity: 0.5 })).to.deep.equal([
            { selector: ":host", declarations: { cursor: "pointer", opacity: "0.5" } },
        ]);
    });

    it("should write a property of Adaptive UI as its CSS property", () => {
        expect(render({ backgroundFill: "red", cornerRadiusTopLeft: "2px" })[0].declarations).to.deep.equal({
            background: "red",
            "border-top-left-radius": "2px",
        });
    });

    it("should write a ref to a token as the var() of its custom property, as the library names it", () => {
        expect(render({ backgroundFill: tokens.fill.$root, cornerRadiusTopLeft: tokens.radius })[0].declarations).to.deep.equal({
            background: "var(--fill)",
            "border-top-left-radius": "var(--radius)",
        });
    });

    it("should write a value of a token type as the library writes it", () => {
        const [rule] = render({ backgroundFill: hex("#336699"), cornerRadiusTopLeft: px(3), shadow: shadow(hex("#000000"), 0, 2, 4) });

        expect(rule.declarations).to.deep.equal({
            background: formatColor(hex("#336699")),
            "border-top-left-radius": "3px",
            "box-shadow": `0px 2px 4px 0px ${formatColor(hex("#000000"))}`,
        });
    });

    it("should write a ref to an interactive token as a rule for each state that it has and the element has", () => {
        const rules = render({ backgroundFill: tokens.fill.interactive }, Interactivity.disabledAttribute);

        expect(rules).to.deep.equal([
            { selector: ":host", declarations: { background: "var(--fill-interactive)" } },
            { selector: ":host(:not([disabled]):hover)", declarations: { background: "var(--fill-interactive-hover)" } },
            { selector: ":host(:not([disabled]):active)", declarations: { background: "var(--fill-interactive-active)" } },
            { selector: ":host([disabled])", declarations: { background: "var(--fill-interactive-disabled)" } },
        ]);
    });

    it("should write only the rest of an interactive token for an element that isn't interactive", () => {
        expect(render({ backgroundFill: tokens.fill.interactive })).to.deep.equal([
            { selector: ":host", declarations: { background: "var(--fill-interactive)" } },
        ]);
    });

    it("should not write a rest for an interactive token that has none", () => {
        expect(render({ backgroundFill: tokens.fill.hoverOnly }, Interactivity.disabledAttribute)).to.deep.equal([
            { selector: ":host(:not([disabled]):hover)", declarations: { background: "var(--fill-hoverOnly-hover)" } },
        ]);
    });

    it("should write a value for each state, of values or refs, in the order rest, focus, hover, active, disabled", () => {
        const rules = render(
            { backgroundFill: { disabled: "grey", hover: tokens.fill.$root, rest: "white", focus: "blue" } },
            Interactivity.disabledAttribute
        );

        expect(rules.map(rule => rule.selector)).to.deep.equal([
            ":host",
            ":host(:not([disabled]):focus-visible)",
            ":host(:not([disabled]):hover)",
            ":host([disabled])",
        ]);
        expect(rules[2].declarations).to.deep.equal({ background: "var(--fill)" });
    });

    it("should write a ref to an interactive token in a set as the value of the token in that state", () => {
        const rules = render(
            { foregroundFill: { rest: tokens.fill.interactive, hover: tokens.fill.$root, disabled: tokens.fill.interactive } },
            Interactivity.disabledAttribute
        );

        expect(rules.map(rule => rule.declarations.color)).to.deep.equal([
            "var(--fill-interactive)",
            "var(--fill)",
            "var(--fill-interactive-disabled)",
        ]);
    });

    it("should leave out a state of a set that refers to an interactive token that doesn't have the state", () => {
        const rules = render({ backgroundFill: { rest: tokens.fill.hoverOnly, hover: tokens.fill.hoverOnly } }, Interactivity.disabledAttribute);

        expect(rules).to.deep.equal([
            { selector: ":host(:not([disabled]):hover)", declarations: { background: "var(--fill-hoverOnly-hover)" } },
        ]);
    });

    it("should leave out a state that is null", () => {
        const rules = render({ backgroundFill: { rest: "white", hover: null } }, Interactivity.disabledAttribute);

        expect(rules).to.have.length(1);
    });

    it("should keep the rules in the order of the states, whatever order the properties give them", () => {
        const rules = render(
            { backgroundFill: { rest: "white", active: "grey" }, foregroundFill: { rest: "black", hover: "blue", active: "navy" } },
            Interactivity.disabledAttribute
        );

        expect(rules.map(rule => rule.selector)).to.deep.equal([":host", ":host(:not([disabled]):hover)", ":host(:not([disabled]):active)"]);
    });

    it("should leave out a state whose selector does not select it, and warn, rather than let a later state replace it", () => {
        const warnings: string[] = [];
        const warn = console.warn;
        console.warn = (message?: unknown) => warnings.push(String(message));
        try {
            const rules = render(
                { backgroundFill: { rest: "white", hover: "grey", active: "black", disabled: "silver" }, opacity: { hover: 0.5 } },
                { ...Interactivity.disabledAttribute, part: "::before" }
            );

            expect(rules).to.deep.equal([
                { selector: "::before", declarations: { background: "white" } },
                { selector: ":host([disabled])::before", declarations: { background: "silver" } },
            ]);
            expect(warnings.join("\n")).to.include("::before");
            expect(warnings.join("\n")).to.include("hover, active");
        } finally {
            console.warn = warn;
        }
    });

    it("should merge the declarations of one state into one rule, in the order of the properties", () => {
        const rules = render({ backgroundFill: tokens.fill.interactive, cursor: "pointer" }, Interactivity.disabledAttribute);

        expect(rules[0]).to.deep.equal({ selector: ":host", declarations: { background: "var(--fill-interactive)", cursor: "pointer" } });
    });

    it("should set the fill of icons to the current color at rest with a foreground fill", () => {
        const rules = render({ foregroundFill: tokens.fill.interactive }, Interactivity.disabledAttribute);

        expect(rules[0].declarations).to.deep.equal({ color: "var(--fill-interactive)", fill: "currentcolor" });
        expect(rules[1].declarations).to.deep.equal({ color: "var(--fill-interactive-hover)" });
    });

    it("should make the selectors of the target", () => {
        const rules = render({ backgroundFill: "red" }, { part: ".control", contextCondition: "[appearance='accent']" });

        expect(rules[0].selector).to.equal(":host([appearance='accent']) .control");
    });

    it("should name the custom properties as the library is asked to", () => {
        const prefixed = libraryTokenProperties(library, { name: token => `ds-${token.name.split(".").join("-")}` });
        const [rule] = renderRules([["cornerRadiusTopLeft", tokens.radius]], {}, prefixed).rules;

        expect(rule.declarations["border-top-left-radius"]).to.equal("var(--ds-radius)");
    });

    it("should refer only to custom properties that the library writes", () => {
        const css = toCSS(library, { converters: adaptiveConverters(library) });
        const rules = render(
            { backgroundFill: tokens.fill.interactive, foregroundFill: tokens.fill.hoverOnly, cornerRadiusTopLeft: tokens.radius },
            Interactivity.disabledAttribute
        );
        const referenced = formatRules(rules)
            .match(/var\((--[^)]+)\)/g)!
            .map(v => v.slice(4, -1));

        expect(referenced).to.have.length(6);
        referenced.forEach(property => expect(css).to.include(`${property}:`));
    });
});

describe("libraryTokenProperties", () => {
    it("should have the states that an interactive token has", () => {
        expect(resolve(["fill", "interactive"])).to.deep.equal({
            property: "--fill-interactive",
            states: [InteractiveState.rest, InteractiveState.hover, InteractiveState.active, InteractiveState.disabled],
            isContext: true,
        });
        expect(resolve(["fill", "$root"])).to.deep.equal({ property: "--fill", isContext: true });
    });

    it("should throw for a path that isn't a token", () => {
        expect(() => resolve(["fill", "missing"])).to.throw("There is no token named fill.missing");
    });
});

describe("values on a fill", () => {
    interface PairTokens {
        context: DesignToken.Color;
        contextStates: InteractiveToken<DesignToken.Values.Color>;
        contrast: DesignToken.Color;
        fill: InteractiveToken<DesignToken.Values.Color>;
        other: InteractiveToken<DesignToken.Values.Color>;
        // Half of black or white for the context, as a color and as a set.
        veil: DesignToken.Color;
        veils: InteractiveToken<DesignToken.Values.Color>;
    }

    const isDark = (color: DesignToken.Values.Readonly.Color) => Number(color.components[0]) < 0.5;
    const veil = (context: DesignToken.Values.Readonly.Color) => ({ ...hex(isDark(context) ? "#ffffff" : "#000000"), alpha: 0.5 });
    const onFillRecipes = recipes({
        contrast: (context: DesignToken.Values.Readonly.Color) => (isDark(context) ? hex("#ffffff") : hex("#000000")),
        veil,
        veils: (context: DesignToken.Values.Readonly.Color) => ({ rest: veil(context) }),
    });
    const t = refs<PairTokens>();
    const fills = Library.create<PairTokens>({
        context: { $type: DesignToken.Type.Color, $value: hex("#ffffff") },
        contextStates: { $type: AdaptiveDesignToken.interactive, $value: { rest: t.context, disabled: t.context } },
        contrast: { $type: DesignToken.Type.Color, $value: onFillRecipes.contrast(t.context) },
        fill: { $type: AdaptiveDesignToken.interactive, $value: { rest: hex("#202020"), hover: hex("#e0e0e0"), disabled: hex("#808080") } },
        other: { $type: AdaptiveDesignToken.interactive, $value: { rest: hex("#e0e0e0") } },
        veil: { $type: DesignToken.Type.Color, $value: onFillRecipes.veil(t.context) },
        veils: { $type: AdaptiveDesignToken.interactive, $value: onFillRecipes.veils(t.context) },
    }, { types: adaptiveTokenTypes });
    const context = { context: t.context, contextStates: t.contextStates };
    const onFills = libraryTokenProperties(fills, context);
    const renderOnFill = (properties: Record<string, StyleValues>): string[] =>
        formatRules(renderRules(Object.entries(properties), Interactivity.disabledAttribute, onFills).rules).split("\n");

    it("should write the foreground on the background fill as the var() of its custom property, in each state of the fill", () => {
        expect(renderOnFill({ backgroundFill: t.fill, foregroundFill: t.contrast })).to.deep.equal([
            ":host { background: var(--fill); color: var(--contrast-on-fill); fill: currentcolor; }",
            ":host(:not([disabled]):hover) { background: var(--fill-hover); color: var(--contrast-on-fill-hover); }",
            ":host([disabled]) { background: var(--fill-disabled); color: var(--contrast-on-fill-disabled); }",
        ]);
        expect(renderRules([["backgroundFill", t.other], ["foregroundFill", t.contrast]], {}, onFills).onFills).to.deep.equal([
            { token: t.contrast, fill: t.other },
        ]);
    });

    it("should be the token itself without a background fill, and for the box, which is on the context of the parent", () => {
        expect(renderOnFill({ foregroundFill: t.contrast })).to.deep.equal([":host { color: var(--contrast); fill: currentcolor; }"]);
        expect(renderOnFill({ backgroundFill: t.other, borderFillTop: t.contrast })).to.deep.equal([
            ":host { background: var(--other); border-top-color: var(--contrast); }",
        ]);
    });

    it("should be the token itself without the tokens of the color context, which a value on a fill needs", () => {
        const withoutContext = libraryTokenProperties(fills);
        const withoutStates = libraryTokenProperties(fills, { context: t.context });

        expect(formatRules(renderRules([["backgroundFill", t.other], ["foregroundFill", t.contrast]], {}, withoutContext).rules)).to.equal(
            ":host { background: var(--other); color: var(--contrast); fill: currentcolor; }"
        );
        expect(() => withoutStates(["contrast"], ["fill"])).to.throw("needs the tokens of the color context and of its states");
    });

    describe("onFillCSS", () => {
        it("should write the custom properties of each value on a fill in each state that it has, as the library writes its tokens", () => {
            expect(onFillCSS(fills, [{ token: t.contrast, fill: t.fill }], context)).to.equal(
                "--contrast-on-fill:#ffffff;--contrast-on-fill-hover:#000000;--contrast-on-fill-disabled:#000000;"
            );
        });

        it("should write a value as the library writes a value of the type of its token, and a member of a set as it writes a set", () => {
            expect(onFillCSS(fills, [{ token: t.veil, fill: t.other }, { token: t.veils, fill: t.other }], context)).to.equal(
                "--veil-on-other:#00000080;--veils-on-other:rgba(0, 0, 0, 0.5);"
            );
        });

        it("should be the values in the scope of the library it is given", () => {
            const layer = fills.extend({ fill: { $value: { rest: hex("#f0f0f0") } } });

            expect(onFillCSS(layer, [{ token: t.contrast, fill: t.fill }], context)).to.equal("--contrast-on-fill:#000000;");
        });

        it("should write a value once, and name it as the library is asked to", () => {
            const name = (token: { name: string }) => `ds-${token.name.split(".").join("-")}`;
            const values = [
                { token: t.contrast, fill: t.other },
                { token: t.contrast, fill: t.other },
            ];

            expect(onFillCSS(fills, values, { ...context, name })).to.equal("--ds-contrast-on-ds-other:#000000;");
            expect(libraryTokenProperties(fills, { ...context, name })(["contrast"], ["other"])).to.deep.equal({
                property: "--ds-contrast-on-ds-other",
                states: ["rest"],
            });
        });
    });
});

describe("formatRules", () => {
    it("should write a rule a line", () => {
        const css = formatRules([
            { selector: ":host", declarations: { background: "var(--fill)", cursor: "pointer" } },
            { selector: ":host(:hover)", declarations: { background: "red" } },
        ]);

        expect(css).to.equal(":host { background: var(--fill); cursor: pointer; }\n:host(:hover) { background: red; }");
    });
});
