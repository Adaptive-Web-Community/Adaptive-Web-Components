import { DesignToken, Library, refs } from "design-token-library";
import { Color } from "../core/color/color.js";
import { white } from "../core/color/utilities/color-constants.js";
import { formerNames } from "../core/token-metadata.js";
import { AdaptiveDesignToken, InteractiveToken } from "../core/token-types.js";

/**
 * The tokens of the color context, under `color`.
 *
 * @public
 */
export interface ColorContextTokens {
    /**
     * The color that the content is on, which the recipes that need a reference read.
     *
     * @remarks
     * A layer is a library that is extended with the color of the layer as the context, so its content is made in it.
     */
    context: DesignToken.Color;

    /**
     * The color that the content is on in each state, which a recipe that decides across the states reads.
     *
     * @remarks
     * It is the context at rest and disabled until it is set. The content of a fill is on the fill in each of its states, so the fill is
     * the context in each state.
     */
    contextStates: InteractiveToken<Color>;
}

/**
 * The tokens of a library that has the color context.
 *
 * @public
 */
export interface ColorContextLibraryTokens {
    color: ColorContextTokens;
}

const tokens = refs<ColorContextLibraryTokens>().color;

/**
 * The configuration of the color context, for the library.
 *
 * @public
 */
export const colorContext: Library.Config<ColorContextTokens, ColorContextLibraryTokens> = {
    context: {
        $type: DesignToken.Type.Color,
        $value: white,
        // 0.x named the color context after the fill it was.
        $extensions: formerNames("fill-color"),
    },
    contextStates: {
        $type: AdaptiveDesignToken.interactive,
        $value: { rest: tokens.context, disabled: tokens.context },
    },
};
