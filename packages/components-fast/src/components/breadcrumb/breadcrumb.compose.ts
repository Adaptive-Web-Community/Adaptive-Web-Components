import { FASTElementDefinition } from "@microsoft/fast-element";
import { breadcrumbDocumentation, breadcrumbSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Breadcrumb } from "./breadcrumb.js";
import { aestheticStyles, templateStyles } from "./breadcrumb.styles.js";
import { template } from "./breadcrumb.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeBreadcrumb(
    ds: DesignSystem,
    options?: ComposeOptions<Breadcrumb>
): Promise<FASTElementDefinition<typeof Breadcrumb>> {
    const styles = ds.assembleStyles(defaultStyles, breadcrumbDocumentation.structure, breadcrumbSelectors, options);

    return FASTElementDefinition.compose(Breadcrumb, {
        name: `${ds.prefix}-breadcrumb`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
