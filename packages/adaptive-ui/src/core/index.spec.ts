import { expect } from "chai";
import * as core from "./index.js";

describe("core index", () => {
    it("should export the public api", () => {
        [
            "rgbColor",
            "parseColor",
            "createPaletteOkhsl",
            "linearGradient",
            "shadow",
            "Interactivity",
            "StyleProperty",
            "createDensity",
            "typeScale",
            "AdaptiveDesignToken",
            "evaluate",
            "adaptiveConverters",
            "InteractiveState",
            "mapStates",
            "renderStyleRules",
            "onFill",
            "contrastColor",
            "blackOrWhiteByContrast",
        ].forEach(name => {
            expect(core, name).to.have.property(name);
        });
    });
});
