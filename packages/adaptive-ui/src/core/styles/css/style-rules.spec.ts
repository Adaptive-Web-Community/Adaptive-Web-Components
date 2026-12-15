import { adaptiveTokenTypes } from "../../token-equality.js";
import { expect } from "chai";
import { DesignToken, hex, Library, pathOf, recipes, refs } from "design-token-library";
import type { Structure } from "../../documentation/structure.js";
import { InteractiveState } from "../../interactive.js";
import { AdaptiveDesignToken, InteractiveToken } from "../../token-types.js";
import { Focus, Interactivity, type CssSelectors } from "./selectors.js";
import { StyleRules } from "../rule.js";
import { Treatment } from "../treatment.js";
import { libraryTreatments, treatment, TreatmentToken } from "../treatment-token.js";
import { formatRules, libraryTokenProperties } from "./rules.js";
import { AnatomyTreatments, renderStyleRules } from "./style-rules.js";

interface Tokens {
    focus: DesignToken.Color;
    fill: InteractiveToken<DesignToken.Values.Color>;
    // The treatments of the anatomy that the specs apply, and some to refer to from a rule.
    treatments: {
        disabled: TreatmentToken;
        focusIndicator: TreatmentToken;
        focusStates: TreatmentToken;
        focusReset: TreatmentToken;
        shape: { $root: TreatmentToken; round: TreatmentToken };
    };
}

const tokens = refs<Tokens>();
const library = Library.create<Tokens>({
    focus: { $type: DesignToken.Type.Color, $value: hex("#0000ff") },
    fill: { $type: AdaptiveDesignToken.interactive, $value: { rest: hex("#ffffff"), hover: hex("#eeeeee"), focus: hex("#dddddd"), disabled: hex("#cccccc") } },
    treatments: {
        disabled: treatment({ properties: { cursor: "not-allowed" } }),
        focusIndicator: treatment({ properties: { outlineColor: tokens.focus, outlineStyle: "solid" } }),
        focusStates: treatment({ properties: { backgroundFill: tokens.fill, outlineStyle: { rest: "none" }, opacity: { focus: 1 } } }),
        focusReset: treatment({ properties: { outlineStyle: "none" } }),
        shape: {
            $root: treatment({ properties: { cornerRadius: "4px" } }),
            round: treatment({ properties: { cornerRadius: "999px" } }),
        },
    },
}, { types: adaptiveTokenTypes });
const treatments = libraryTreatments(library);

type Parts = { control: string; button: string; label: string; indicator: string; input: string };
const selectors = (overrides: Partial<CssSelectors> = {}): CssSelectors => ({
    interactivity: Interactivity.disabledAttribute,
    conditionSelectors: {},
    partSelectors: { control: ".control", button: "button", label: ".label", indicator: ".indicator", input: ".input" },
    ...overrides,
});

const disabled = tokens.treatments.disabled;
const render = (
    styleRules: StyleRules,
    cssSelectors?: CssSelectors<any, any>,
    anatomyTreatments?: AnatomyTreatments,
    structure: Structure = { interactive: true, parts: {} }
): string[] =>
    formatRules(renderStyleRules(styleRules, { tokens: libraryTokenProperties(library), treatments, structure, selectors: cssSelectors, anatomyTreatments }).rules)
        .split("\n")
        .filter(line => line !== "");

const warningsOf = (renderWarnings: () => void): string[] => {
    const warnings: string[] = [];
    const warn = console.warn;
    console.warn = (message?: unknown) => warnings.push(String(message));
    try {
        renderWarnings();
    } finally {
        console.warn = warn;
    }
    return warnings;
};

describe("renderStyleRules", () => {
    it("should render each rule, its treatments and then its properties", () => {
        const shape: Treatment = { properties: { opacity: 0.5, cursor: "default" } };

        expect(render([{ treatments: [shape], properties: { cursor: "pointer" } }])).to.deep.equal([":host { opacity: 0.5; cursor: pointer; }"]);
    });

    it("should read a treatment of the library that a rule refers to, a group standing for its root", () => {
        expect(render([{ treatments: [tokens.treatments.shape] }])).to.deep.equal([":host { border-top-left-radius: 4px; border-top-right-radius: 4px; border-bottom-right-radius: 4px; border-bottom-left-radius: 4px; }"]);
        expect(render([{ treatments: [tokens.treatments.shape, tokens.treatments.shape.round, { properties: { opacity: 0.5 } }] }])).to.deep.equal([
            ":host { border-top-left-radius: 999px; border-top-right-radius: 999px; border-bottom-right-radius: 999px; border-bottom-left-radius: 999px; opacity: 0.5; }",
        ]);
    });

    it("should apply the interactivity of the anatomy to the rules", () => {
        expect(render([{ properties: { backgroundFill: tokens.fill } }], selectors({ interactivity: Interactivity.disabledAttribute }))).to.deep.equal([
            ":host { background: var(--fill); }",
            ":host(:not([disabled]):focus-visible) { background: var(--fill-focus); }",
            ":host(:not([disabled]):hover) { background: var(--fill-hover); }",
            ":host([disabled]) { background: var(--fill-disabled); }",
        ]);
    });

    it("should ignore the interactivity of the anatomy for a target that says so, for its focus without the interactive conditions", () => {
        const rules = render(
            [{ target: { ignoreInteractivity: true }, properties: { backgroundFill: { focus: "blue" } } }],
            selectors({ interactivity: Interactivity.disabledAttribute })
        );

        expect(rules).to.deep.equal([":host(:focus-visible) { background: blue; }"]);
    });

    it("should apply the context of the anatomy to a rule without one, and drop a part that is the context", () => {
        const rules = render(
            [{ properties: { opacity: 1 } }, { target: { part: "button" }, properties: { opacity: 0 } }],
            selectors({ selfSelector: "button", interactivity: Interactivity.never })
        );

        expect(rules).to.deep.equal(["button { opacity: 1; }", "button { opacity: 0; }"]);
    });

    describe("the disabled treatment", () => {
        it("should apply to the context when the component can be disabled", () => {
            expect(render([], selectors(), { disabled })).to.deep.equal([":host([disabled]) { cursor: not-allowed; }"]);
        });

        it("should apply to all of it when the focus target is a part", () => {
            expect(render([], selectors({ focus: Focus.partFocused<Parts>("control") }), { disabled })).to.include(
                ":host([disabled]) * { cursor: not-allowed; }"
            );
        });

        it("should not apply when the component can't be disabled, without an anatomy, or without the treatment", () => {
            expect(render([], selectors({ interactivity: Interactivity.hrefAttribute }), { disabled })).to.deep.equal([]);
            expect(render([], undefined, { disabled })).to.deep.equal([]);
            expect(render([], selectors())).to.deep.equal([]);
        });
    });

    describe("the cursor", () => {
        it("should not be set for a component without focus or a cursor part", () => {
            expect(render([], selectors({ interactivity: Interactivity.hrefAttribute }))).to.deep.equal([]);
        });

        it("should be the pointer on the context for a focusable context", () => {
            expect(render([], selectors({ interactivity: Interactivity.hrefAttribute, focus: Focus.contextFocused() }))).to.deep.equal([
                ":host([href]) { cursor: pointer; }",
            ]);
        });

        it("should be on the focus target part", () => {
            expect(
                render([], selectors({ interactivity: Interactivity.hrefAttribute, focus: Focus.partFocused<Parts>("control") }))
            ).to.include(":host([href]) .control { cursor: pointer; }");
        });

        it("should be the one the anatomy says, a pointer on the focus target if it says none", () => {
            expect(render([], selectors({ interactivity: Interactivity.hrefAttribute, cursor: { part: "label", cursorType: "text" } }))).to.deep.equal([
                ":host([href]) .label { cursor: text; }",
            ]);
            expect(
                render(
                    [],
                    selectors({ interactivity: Interactivity.hrefAttribute, focus: Focus.partFocused<Parts>("control"), cursor: {} })
                )
            ).to.deep.equal([":host([href]) .control { cursor: pointer; }"]);
        });

        it("should not be set when the anatomy turns it off, or for a component that isn't interactive", () => {
            expect(render([], selectors({ interactivity: Interactivity.hrefAttribute, focus: Focus.contextFocused(), cursor: false }))).to.deep.equal([]);
            expect(render([], selectors({ interactivity: Interactivity.never, focus: Focus.contextFocused() }))).to.deep.equal([]);
        });
    });

    describe("the focus", () => {
        const focusIndicator = tokens.treatments.focusIndicator;

        it("should apply the focus indicator to the focus target, in the focus state", () => {
            expect(render([], selectors({ interactivity: Interactivity.never, focus: Focus.contextFocused() }), { focusIndicator })).to.deep.equal([
                ":host(:focus-visible) { outline-color: var(--focus); outline-style: solid; }",
            ]);
        });

        it("should take the focus of a set or of an interactive token, and leave out a set without one", () => {
            const indicator = tokens.treatments.focusStates;

            expect(render([], selectors({ interactivity: Interactivity.never, focus: Focus.contextFocused() }), { focusIndicator: indicator })).to.deep.equal([
                ":host(:focus-visible) { background: var(--fill-focus); opacity: 1; }",
            ]);
        });

        it("should apply the focus reset to the reset target", () => {
            const focusReset = tokens.treatments.focusReset;
            const rules = render(
                [],
                selectors({ interactivity: Interactivity.never, focus: Focus.partWithin<Parts>("indicator", "input") }),
                { focusReset }
            );

            expect(rules).to.include(" .input:focus-visible { outline-style: none; }");
        });

        it("should not apply without a focus, or the reset without a reset target", () => {
            const focusReset = tokens.treatments.focusReset;

            expect(render([], selectors({ interactivity: Interactivity.never }), { focusIndicator, focusReset })).to.deep.equal([]);
            expect(render([], selectors({ interactivity: Interactivity.never, focus: Focus.contextFocused() }), { focusReset })).to.deep.equal([]);
        });
    });

    describe("whether a part presents as interactive", () => {
        const quiet: Structure = { parts: {} };
        const nesting: Structure = {
            interactive: true,
            parts: {
                group: {
                    interactive: false,
                    parts: { action: { interactive: true }, label: {} },
                },
            },
        };
        const partSelectors = { ...selectors().partSelectors, group: ".group", action: ".action" };

        it("should write the rest and the disabled of a property set to a token when the part does not present as interactive", () => {
            expect(render([{ properties: { backgroundFill: tokens.fill } }], selectors(), undefined, quiet)).to.deep.equal([
                ":host { background: var(--fill); }",
                ":host([disabled]) { background: var(--fill-disabled); }",
            ]);
        });

        it("should give an omitted part the value of the part it is in, and an omitted component no interactive states", () => {
            const css = selectors({ partSelectors });

            expect(render([{ target: { part: "label" }, properties: { backgroundFill: tokens.fill } }], css, undefined, nesting)).to.deep.equal([
                " .label { background: var(--fill); }",
                ":host([disabled]) .label { background: var(--fill-disabled); }",
            ]);
            expect(render([{ target: { part: "action" }, properties: { backgroundFill: tokens.fill } }], css, undefined, nesting)).to.deep.equal([
                " .action { background: var(--fill); }",
                ":host(:not([disabled])) .action:focus-visible { background: var(--fill-focus); }",
                ":host(:not([disabled])) .action:hover { background: var(--fill-hover); }",
                ":host([disabled]) .action { background: var(--fill-disabled); }",
            ]);
        });

        it("should warn and not write hover, active, or focus named on a part that does not present as interactive", () => {
            const warnings = warningsOf(() => {
                expect(
                    render([{ properties: { backgroundFill: { rest: "white", hover: "grey", disabled: "silver" } } }], selectors(), undefined, quiet)
                ).to.deep.equal([":host { background: white; }", ":host([disabled]) { background: silver; }"]);
            });

            expect(warnings.join("\n")).to.include("hover");
        });
    });

    it("should render the rules of the anatomy before the style rules", () => {
        expect(render([{ properties: { opacity: 1 } }], selectors(), { disabled })).to.deep.equal([
            ":host([disabled]) { cursor: not-allowed; }",
            ":host { opacity: 1; }",
        ]);
    });
});

describe("the values on a fill of renderStyleRules", () => {
    interface ContextTokens {
        context: DesignToken.Color;
        contextStates: InteractiveToken<DesignToken.Values.Color>;
        // Black or white for the context, and a fill that is a step from it, both relative to the context.
        contrast: DesignToken.Color;
        subtle: DesignToken.Color;
        fill: InteractiveToken<DesignToken.Values.Color>;
        other: InteractiveToken<DesignToken.Values.Color>;
        gradient: DesignToken.Gradient;
        treatments: { fillOn: TreatmentToken };
    }

    const isDark = (color: DesignToken.Values.Readonly.Color) => Number(color.components[0]) < 0.5;
    const contextRecipes = recipes({
        contrast: (context: DesignToken.Values.Readonly.Color) => (isDark(context) ? hex("#ffffff") : hex("#000000")),
        subtle: (context: DesignToken.Values.Readonly.Color) => (isDark(context) ? hex("#333333") : hex("#cccccc")),
    });
    const t = refs<ContextTokens>();
    const contextLibrary = Library.create<ContextTokens>({
        context: { $type: DesignToken.Type.Color, $value: hex("#ffffff") },
        contextStates: { $type: AdaptiveDesignToken.interactive, $value: { rest: t.context, disabled: t.context } },
        contrast: { $type: DesignToken.Type.Color, $value: contextRecipes.contrast(t.context) },
        subtle: { $type: DesignToken.Type.Color, $value: contextRecipes.subtle(t.context) },
        fill: { $type: AdaptiveDesignToken.interactive, $value: { rest: hex("#202020"), hover: hex("#e0e0e0") } },
        other: { $type: AdaptiveDesignToken.interactive, $value: { rest: hex("#e0e0e0") } },
        gradient: {
            $type: DesignToken.Type.Gradient,
            $value: [
                { color: hex("#000000"), position: 0 },
                { color: hex("#ffffff"), position: 1 },
            ],
        },
        treatments: { fillOn: treatment({ properties: { backgroundFill: t.fill, foregroundFill: t.contrast } }) },
    }, { types: adaptiveTokenTypes });
    const contextTokens = libraryTokenProperties(contextLibrary, { context: t.context, contextStates: t.contextStates });
    const structure: Structure = { interactive: true, parts: { control: { parts: { button: {} } }, label: {} } };
    const renderOnFills = (
        styleRules: StyleRules,
        cssSelectors: CssSelectors<any, any> = selectors(),
        anatomyTreatments?: AnatomyTreatments,
        parts: Structure = structure
    ) => renderStyleRules(styleRules, { tokens: contextTokens, treatments: libraryTreatments(contextLibrary), structure: parts, selectors: cssSelectors, anatomyTreatments });
    const lines = (styleRules: StyleRules, cssSelectors?: CssSelectors<any, any>, parts?: Structure) =>
        formatRules(renderOnFills(styleRules, cssSelectors, undefined, parts).rules).split("\n");
    const names = (styleRules: StyleRules) =>
        renderOnFills(styleRules).onFills.map(({ token, fill }) => `${pathOf(token).join(".")} on ${pathOf(fill).join(".")}`);

    it("should make the foreground of a rule on its background fill, in each state of the fill", () => {
        expect(lines([{ properties: { backgroundFill: t.fill, foregroundFill: t.contrast } }])).to.deep.equal([
            ":host { background: var(--fill); color: var(--contrast-on-fill); fill: currentcolor; }",
            ":host(:not([disabled]):hover) { background: var(--fill-hover); color: var(--contrast-on-fill-hover); }",
        ]);
        expect(names([{ properties: { backgroundFill: t.fill, foregroundFill: t.contrast } }])).to.deep.equal(["contrast on fill"]);
    });

    it("should be the token itself without a fill, and for a token that doesn't depend on the context", () => {
        expect(lines([{ properties: { foregroundFill: t.contrast } }])).to.deep.equal([":host { color: var(--contrast); fill: currentcolor; }"]);
        expect(lines([{ properties: { backgroundFill: t.fill, foregroundFill: t.other } }])[0]).to.equal(
            ":host { background: var(--fill); color: var(--other); fill: currentcolor; }"
        );
        expect(names([{ properties: { foregroundFill: t.contrast } }])).to.deep.equal([]);
    });

    it("should make the foreground of a part on the fill of the context, in the state of the context", () => {
        expect(lines([
            { properties: { backgroundFill: t.fill } },
            { target: { part: "label" }, properties: { foregroundFill: t.contrast } },
        ])).to.deep.equal([
            ":host { background: var(--fill); }",
            ":host(:not([disabled]):hover) { background: var(--fill-hover); --contrast-on-fill: var(--contrast-on-fill-hover); }",
            " .label { color: var(--contrast-on-fill); fill: currentcolor; }",
        ]);
    });

    it("should leave a part that is not interactive with the on-fill property, which the fill's owner sets", () => {
        const still: Structure = { interactive: true, parts: { label: { interactive: false } } };

        expect(lines([
            { properties: { backgroundFill: t.fill } },
            { target: { part: "label" }, properties: { foregroundFill: t.contrast } },
        ], selectors(), still)).to.deep.equal([
            ":host { background: var(--fill); }",
            ":host(:not([disabled]):hover) { background: var(--fill-hover); --contrast-on-fill: var(--contrast-on-fill-hover); }",
            " .label { color: var(--contrast-on-fill); fill: currentcolor; }",
        ]);
    });

    it("should make the box of a part on the fill of its parent, and its content on its own fill", () => {
        expect(lines([
            { target: { part: "control" }, properties: { backgroundFill: t.other } },
            { target: { part: "button" }, properties: { backgroundFill: t.subtle, foregroundFill: t.contrast } },
        ])).to.deep.equal([
            " .control { background: var(--other); }",
            " button { color: var(--contrast-on-subtle); fill: currentcolor; }",
            " .control button { background: var(--subtle-on-other); }",
        ]);
        expect(names([
            { target: { part: "control" }, properties: { backgroundFill: t.other } },
            { target: { part: "button" }, properties: { backgroundFill: t.subtle, foregroundFill: t.contrast } },
        ])).to.deep.equal(["contrast on subtle", "subtle on other"]);
    });

    it("should match the state of the part above, and the part's own state", () => {
        expect(lines([
            { target: { part: "control" }, properties: { backgroundFill: t.fill } },
            { target: { part: "button", partState: InteractiveState.hover }, properties: { backgroundFill: t.subtle } },
        ])).to.deep.equal([
            " .control { background: var(--fill); }",
            ":host(:not([disabled])) .control:hover { background: var(--fill-hover); --subtle-on-fill: var(--subtle-on-fill-hover); }",
            " .control button:hover { background: var(--subtle-on-fill); }",
        ]);
    });

    it("should keep the token itself where the fill above has a condition, and leave out a fill that can't match with the rule", () => {
        const conditions = selectors({ conditionSelectors: { selected: ".selected" } });

        expect(lines([
            { target: { conditions: { selected: true } }, properties: { backgroundFill: t.other } },
            { target: { conditions: { selected: false } }, properties: { backgroundFill: t.fill } },
            { target: { part: "label", conditions: { selected: true } }, properties: { foregroundFill: t.contrast } },
        ], conditions)).to.deep.equal([
            ":host(.selected) { background: var(--other); }",
            ":host(:not(.selected)) { background: var(--fill); }",
            ":host(:not(.selected):not([disabled]):hover) { background: var(--fill-hover); }",
            ":host(.selected) .label { color: var(--contrast); fill: currentcolor; }",
            ":host(.selected) .label { color: var(--contrast-on-other); fill: currentcolor; }",
        ]);
    });

    it("should not make a value on a fill that can't be the context, like a gradient or the context itself", () => {
        expect(names([{ properties: { backgroundFill: t.gradient, foregroundFill: t.contrast } }])).to.deep.equal([]);
        expect(names([{ properties: { backgroundFill: t.context, foregroundFill: t.contrast } }])).to.deep.equal([]);
    });

    it("should have each value on a fill once, with those of the treatments of the anatomy", () => {
        const rendered = renderOnFills([{ treatments: [t.treatments.fillOn] }], selectors(), { disabled: t.treatments.fillOn });

        // A ref read from a treatment of the library is a new one, so it is compared by its path.
        expect(rendered.onFills.map(({ token, fill }) => [pathOf(token), pathOf(fill)])).to.deep.equal([[["contrast"], ["fill"]]]);
    });
});
