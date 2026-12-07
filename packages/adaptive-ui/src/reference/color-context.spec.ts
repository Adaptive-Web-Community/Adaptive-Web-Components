import { expect } from "chai";
import { hex, Library, toCSS } from "design-token-library";
import { formatColor } from "../core/color/color.js";
import { adaptiveTokenTypes } from "../core/token-equality.js";
import { adaptiveConverters } from "../core/token-css.js";
import { getIntendedFor } from "../core/token-metadata.js";
import { colorContext, ColorContextLibraryTokens } from "./color-context.js";

const create = () => Library.create<ColorContextLibraryTokens>({ color: colorContext }, { types: adaptiveTokenTypes });

describe("color context", () => {
    it("should be white until it is set, as it was", () => {
        expect(formatColor(create().tokens.color.context.$value)).to.equal("#ffffff");
    });

    it("should have the name the token had", () => {
        expect(create().tokens.color.context.name).to.equal("color.context");
    });

    it("should leave what it's for to its type", () => {
        expect(getIntendedFor(create().tokens.color.context)).to.deep.equal([]);
    });

    it("should be set for the content of a layer by extending the library, which leaves the library as it was", () => {
        const library = create();
        const layer = library.extend({ color: { context: { $value: hex("#808080") } } });

        expect(formatColor(layer.tokens.color.context.$value)).to.equal("#808080");
        expect(formatColor(library.tokens.color.context.$value)).to.equal("#ffffff");
        expect(toCSS(layer, { converters: adaptiveConverters(layer) })).to.equal(
            "--color-context:#808080;--color-contextStates:#808080;--color-contextStates-disabled:#808080;"
        );
    });

    describe("in each state", () => {
        it("should be the context at rest and disabled until it is set", () => {
            const library = create();
            library.tokens.color.context.set(hex("#808080"));
            const states = library.tokens.color.contextStates.$value;

            expect(Object.keys(states)).to.deep.equal(["rest", "disabled"]);
            expect(formatColor(states.rest!)).to.equal("#808080");
            expect(formatColor(states.disabled!)).to.equal("#808080");
        });

        it("should be set to the states of a fill", () => {
            const library = create().extend({ color: { contextStates: { $value: { rest: hex("#ffffff"), hover: hex("#000000") } } } });

            expect(Object.keys(library.tokens.color.contextStates.$value)).to.deep.equal(["rest", "hover"]);
        });
    });
});
