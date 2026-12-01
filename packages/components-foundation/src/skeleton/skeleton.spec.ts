import { expect } from "chai";
import { skeletonAria } from "./skeleton.js";

describe("skeletonAria", () => {
    it("should be hidden", () => {
        expect(skeletonAria()).to.deep.equal({ ariaHidden: "true" });
    });
});
