import { expect } from "chai";
import { Focus } from "@adaptive-web/adaptive-ui";
import { DesignSystem } from "./design-system.js";

const selectors = {
    conditionSelectors: {},
    partSelectors: { content: ".content" },
};

describe("DesignSystem", () => {
    it("renders a part through its CSS selector", () => {
        const css = new DesignSystem("test").renderStyles(undefined, selectors, [
            { target: { part: "content" }, properties: { cursor: "pointer" } },
        ]);

        expect(css).to.include(".content { cursor: pointer; }");
    });

    it("renders the focus of a part through its CSS selector", () => {
        const css = new DesignSystem("test").renderStyles(undefined, { ...selectors, focus: Focus.partFocused("content") });

        expect(css).to.include(".content:focus-visible");
    });

    it("renders no rules without style rules or focus", () => {
        expect(new DesignSystem("test").renderStyles()).to.equal("");
    });
});
