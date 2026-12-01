import { parseColor } from "@adaptive-web/adaptive-ui";
import { createReferenceLibrary, LayerBaseLuminance, type ReferenceLibraryTokens } from "@adaptive-web/adaptive-ui/reference";
import { AdaptiveDesignSystem, type RadioGroup, type Switch } from "@adaptive-web/components-fast";
import { avatarDefinition } from "@adaptive-web/components-fast/avatar";
import { buttonDefinition } from "@adaptive-web/components-fast/button";
import { cardDefinition } from "@adaptive-web/components-fast/card";
import { radioDefinition } from "@adaptive-web/components-fast/radio";
import { radioGroupDefinition } from "@adaptive-web/components-fast/radio-group";
import { switchDefinition } from "@adaptive-web/components-fast/switch";
import { textFieldDefinition } from "@adaptive-web/components-fast/text-field";
import { type Library, refs } from "design-token-library";

// The tokens are in a library. The components are styled with the library of the design system, and this one is the reference system.
const library: Library.Library<ReferenceLibraryTokens> = createReferenceLibrary();
const tokens = refs<ReferenceLibraryTokens>();

// The `color.context` token is the reference for many color recipes - setup the layering system as that basis.
// Look at the css for how this displays in the browser in the plain html model.
library.tokens.color.context.set(tokens.color.layer.fill.ramp.base);

AdaptiveDesignSystem.configure({ library });

// This must be called during initialization for the tokens to be written as css custom properties so the component styling is applied.
// It keeps them up to date as the values of the tokens change.
AdaptiveDesignSystem.adoptTokenStyles();

// All components that are used in html must be defined.
await AdaptiveDesignSystem.defineComponents({
    avatarDefinition,
    buttonDefinition,
    cardDefinition,
    radioDefinition,
    radioGroupDefinition,
    switchDefinition,
    // textFieldDefinition // Uncomment to define the `adaptive-text-field` element.
});

// Simple event handlers to change token values:

document.getElementById("darkMode")!.onchange = function(event) {
    const checked = (event.target as Switch).checked;
    console.log("darkMode change", checked);
    // This token causes the layers to update, including the color context.
    // The constants are for convenience, but try changing them to another decimal value between 0 and 1.
    library.tokens.color.layer.fill.ramp.baseLuminance.set(checked ? LayerBaseLuminance.DarkMode : LayerBaseLuminance.LightMode);
};

document.getElementById("accentColor")!.onchange = function(event) {
    const value = (event.target as RadioGroup).value;
    console.log("accentColor change", value);
    // This token causes the accent palette to update, including any components styled with recipes based on that palette.
    const color = parseColor("#" + value);
    if (color) {
        library.tokens.color.accent.base.set(color);
    }
};
