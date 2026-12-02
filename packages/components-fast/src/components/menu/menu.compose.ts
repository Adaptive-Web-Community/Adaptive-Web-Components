import { FASTElementDefinition } from "@microsoft/fast-element";
import { menuDocumentation, menuSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Menu } from "./menu.js";
import { aestheticStyles, templateStyles } from "./menu.styles.js";
import { template } from "./menu.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeMenu(
    ds: DesignSystem,
    options?: ComposeOptions<Menu>
): Promise<FASTElementDefinition<typeof Menu>> {
    const styles = ds.assembleStyles(defaultStyles, menuDocumentation.structure, menuSelectors, options);

    return FASTElementDefinition.compose(Menu, {
        name: `${ds.prefix}-menu`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
