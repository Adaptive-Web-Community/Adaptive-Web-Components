import { FASTElementDefinition } from "@microsoft/fast-element";
import { listboxDocumentation, listboxSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Listbox } from "./listbox.js";
import { aestheticStyles, templateStyles } from "./listbox.styles.js";
import { template } from "./listbox.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeListbox(
    ds: DesignSystem,
    options?: ComposeOptions<Listbox>
): Promise<FASTElementDefinition<typeof Listbox>> {
    const styles = ds.assembleStyles(defaultStyles, listboxDocumentation.structure, listboxSelectors, options);

    return FASTElementDefinition.compose(Listbox, {
        name: `${ds.prefix}-listbox`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
