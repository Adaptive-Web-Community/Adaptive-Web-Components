import type { ComponentComposition } from "../../design-system/composition.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { accordionDocumentation } from "./accordion.documentation.js";
import { accordionSelectors } from "./accordion.selectors.js";
import { accordionAestheticStyles, accordionTemplateStyles } from "./accordion.styles.js";

/**
 * What a design system composes an {@link AccordionElement} from.
 *
 * @public
 */
export const accordionComposition: ComponentComposition = {
    name: "accordion",
    styles: [componentBaseStyles, accordionTemplateStyles, accordionAestheticStyles],
    structure: accordionDocumentation.structure,
    selectors: accordionSelectors,
};
