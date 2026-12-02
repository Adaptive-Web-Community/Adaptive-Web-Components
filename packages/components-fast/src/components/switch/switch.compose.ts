import { FASTElementDefinition } from "@microsoft/fast-element";
import { switchDocumentation, switchSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Switch } from "./switch.js";
import { aestheticStyles, templateStyles } from "./switch.styles.js";
import { template } from "./switch.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeSwitch(
    ds: DesignSystem,
    options?: ComposeOptions<Switch>
): Promise<FASTElementDefinition<typeof Switch>> {
    const styles = ds.assembleStyles(defaultStyles, switchDocumentation.structure, switchSelectors, options);

    return FASTElementDefinition.compose(Switch, {
        name: `${ds.prefix}-switch`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
