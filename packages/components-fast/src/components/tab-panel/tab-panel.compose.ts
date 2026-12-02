import { FASTElementDefinition } from "@microsoft/fast-element";
import { tabPanelDocumentation, tabPanelSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { TabPanel } from "./tab-panel.js";
import { aestheticStyles, templateStyles } from "./tab-panel.styles.js";
import { template } from "./tab-panel.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeTabPanel(
    ds: DesignSystem,
    options?: ComposeOptions<TabPanel>
): Promise<FASTElementDefinition<typeof TabPanel>> {
    const styles = ds.assembleStyles(defaultStyles, tabPanelDocumentation.structure, tabPanelSelectors, options);

    return FASTElementDefinition.compose(TabPanel, {
        name: `${ds.prefix}-tab-panel`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
