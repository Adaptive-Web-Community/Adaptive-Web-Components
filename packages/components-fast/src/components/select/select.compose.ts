import { FASTElementDefinition } from "@microsoft/fast-element";
import { selectDocumentation, selectSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles, svgIconStyles } from '../../styles/styles.js';
import { Select } from "./select.js";
import { aestheticStyles, templateStyles } from "./select.styles.js";
import { SelectStatics, template } from "./select.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, svgIconStyles, aestheticStyles];

/**
 * @public
 */
export function composeSelect(
    ds: DesignSystem,
    options?: ComposeOptions<Select, SelectStatics>
): Promise<FASTElementDefinition<typeof Select>> {
    if (options?.statics) {
        if (!ds.statics.has(SelectStatics.indicator)) {
            ds.statics.set(
                SelectStatics.indicator,
                options.statics[SelectStatics.indicator]
            );
        }
    }

    const styles = ds.assembleStyles(defaultStyles, selectDocumentation.structure, selectSelectors, options);

    return FASTElementDefinition.compose(Select, {
        name: `${ds.prefix}-select`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
