import { FASTElementDefinition } from "@microsoft/fast-element";
import { anchorDocumentation, anchorSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Anchor } from "./anchor.js";
import { aestheticStyles, templateStyles } from "./anchor.styles.js";
import { template } from "./anchor.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeAnchor(
    ds: DesignSystem,
    options?: ComposeOptions<Anchor>
): Promise<FASTElementDefinition<typeof Anchor>> {
    const styles = ds.assembleStyles(defaultStyles, anchorDocumentation.structure, anchorSelectors, options);

    return FASTElementDefinition.compose(Anchor, {
        name: `${ds.prefix}-anchor`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
