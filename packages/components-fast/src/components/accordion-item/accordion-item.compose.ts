import { FASTElementDefinition } from "@microsoft/fast-element";
import { accordionItemDocumentation, accordionItemSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles, svgIconStyles } from "../../styles/styles.js";
import { AccordionItem } from "./accordion-item.js";
import { aestheticStyles, templateStyles } from "./accordion-item.styles.js";
import { AccordionItemStatics, template } from "./accordion-item.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, svgIconStyles, aestheticStyles];

/**
 * @public
 */
export function composeAccordionItem(
    ds: DesignSystem,
    options?: ComposeOptions<AccordionItem, AccordionItemStatics>
): Promise<FASTElementDefinition<typeof AccordionItem>> {
    if (options?.statics) {
        if (!ds.statics.has(AccordionItemStatics.collapsed)) {
            ds.statics.set(
                AccordionItemStatics.collapsed,
                options.statics[AccordionItemStatics.collapsed]
            );
        }

        if (!ds.statics.has(AccordionItemStatics.expanded)) {
            ds.statics.set(
                AccordionItemStatics.expanded,
                options.statics[AccordionItemStatics.expanded]
            );
        }
    }

    const styles = ds.assembleStyles(defaultStyles, accordionItemDocumentation.structure, accordionItemSelectors, options);

    return FASTElementDefinition.compose(AccordionItem, {
        name: `${ds.prefix}-accordion-item`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
