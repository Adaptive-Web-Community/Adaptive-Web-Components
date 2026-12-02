import { FASTElementDefinition } from "@microsoft/fast-element";
import { badgeDocumentation, badgeSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Badge } from "./badge.js";
import { aestheticStyles, templateStyles } from "./badge.styles.js";
import { template } from "./badge.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeBadge(
    ds: DesignSystem,
    options?: ComposeOptions<Badge>
): Promise<FASTElementDefinition<typeof Badge>> {
    const styles = ds.assembleStyles(defaultStyles, badgeDocumentation.structure, badgeSelectors, options);

    return FASTElementDefinition.compose(Badge, {
        name: `${ds.prefix}-badge`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
