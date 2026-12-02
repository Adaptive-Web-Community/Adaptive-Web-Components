import { FASTElementDefinition } from "@microsoft/fast-element";
import { dialogDocumentation, dialogSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Dialog } from "./dialog.js";
import { aestheticStyles, templateStyles } from "./dialog.styles.js";
import { template } from "./dialog.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeDialog(
    ds: DesignSystem,
    options?: ComposeOptions<Dialog>
): Promise<FASTElementDefinition<typeof Dialog>> {
    const styles = ds.assembleStyles(defaultStyles, dialogDocumentation.structure, dialogSelectors, options);

    return FASTElementDefinition.compose(Dialog, {
        name: `${ds.prefix}-dialog`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
