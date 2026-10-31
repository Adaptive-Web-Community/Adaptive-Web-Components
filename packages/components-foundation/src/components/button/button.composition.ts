import type { ComponentComposition } from "../../design-system/composition.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { buttonDocumentation } from "./button.documentation.js";
import { buttonSelectors } from "./button.selectors.js";
import { buttonAestheticStyles, buttonTemplateStyles } from "./button.styles.js";

/**
 * What a design system composes a {@link ButtonElement} from.
 *
 * @public
 */
export const buttonComposition: ComponentComposition = {
    name: "button",
    styles: [componentBaseStyles, buttonTemplateStyles, buttonAestheticStyles],
    structure: buttonDocumentation.structure,
    selectors: buttonSelectors,
};
