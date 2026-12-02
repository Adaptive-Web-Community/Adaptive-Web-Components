import { changeTreatment, onFill, type StyleRulesFor } from "@adaptive-web/adaptive-ui";
import { createReferenceLibrary, type ReferenceLibraryTokens } from "@adaptive-web/adaptive-ui/reference";
import {
    AdaptiveDesignSystem,
    CheckboxStatics,
    composeCheckbox,
    DesignSystem,
} from "@adaptive-web/components-fast";
import { radioDefinition } from "@adaptive-web/components-fast/radio";
import { radioGroupDefinition } from "@adaptive-web/components-fast/radio-group";
import { switchDefinition } from "@adaptive-web/components-fast/switch";
import { checkboxDocumentation } from "@adaptive-web/components-foundation";
import { type Library, refs } from "design-token-library";
import checkIcon from "./assets/check.svg";
import indeterminateIcon from "./assets/indeterminate.svg";

// The tokens are in a library. The components are styled with the library of the design system, and this one is the reference system.
const referenceLibrary: Library.Library<ReferenceLibraryTokens> = createReferenceLibrary();
const tokens = refs<ReferenceLibraryTokens>();

// A treatment is a token too, and is changed by extending the library. The selected state of the selectable controls gets the discernible
// neutral fill too, so the components that use it, and the treatments composed of it, follow.
const library: Library.Library<ReferenceLibraryTokens> = referenceLibrary.extend({
    treatments: {
        selectableControlSelected: changeTreatment(referenceLibrary, tokens.treatments.selectableControlSelected, {
            treatments: [{ insert: tokens.color.neutral.treatments.fillDiscernibleControl }],
        }),
    },
});

// --- Example part 1 ---

// Define the components of the default design system, styled with the library that changes the selected state.
AdaptiveDesignSystem.configure({ library });
AdaptiveDesignSystem.adoptTokenStyles();
await AdaptiveDesignSystem.defineComponents({
    radioDefinition,
    radioGroupDefinition,
    switchDefinition,
});

// --- Example part 2 ---

// Define custom style rules. A rule refers to the tokens and the treatments of the library by their refs, and a value on a fill is made
// in the context of the fill it is on.
const styleRules: StyleRulesFor<typeof checkboxDocumentation> = [
    {
        target: {
            part: "control",
        },
        // Custom properties of a treatment: an outline of the accent.
        properties: {
            backgroundFill: tokens.color.neutral.fill.subtle,
            borderFill: tokens.color.accent.stroke.readable,
            foregroundFill: onFill(tokens.color.accent.stroke.readable, { fill: tokens.color.neutral.fill.subtle }),
        },
    },
    {
        target: {
            conditions: { checked: true },
            part: "control",
        },
        // A treatment of the library.
        treatments: [tokens.color.accent.treatments.fillReadableControl],
    },
    {
        target: {
            part: "label",
        },
        properties: {
            fontFamily: "Times",
            fontSize: "20px",
        },
    },
];

// A design system with a prefix of its own, which renders the styles of its components with a library of its own.
const myDS = new DesignSystem("my", customElements, undefined, library);
myDS.adoptTokenStyles();

const myCheckboxDefinition = composeCheckbox(
    myDS,
    {
        // Customizing a component definition, currently the `statics` are not exported individually.
        statics: {
            [CheckboxStatics.checked]: checkIcon,
            [CheckboxStatics.indeterminate]: indeterminateIcon,
        },
        styleRules,
    }
);

await myDS.defineComponents({
    myCheckboxDefinition,
});
