import { FASTElementDefinition } from "@microsoft/fast-element";
import { checkboxDocumentation, checkboxSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles, svgIconStyles } from "../../styles/styles.js";
import { Checkbox } from "./checkbox.js";
import { aestheticStyles, templateStyles } from "./checkbox.styles.js";
import { CheckboxStatics, template } from "./checkbox.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, svgIconStyles, aestheticStyles];

/**
 * @public
 */
export function composeCheckbox(
    ds: DesignSystem,
    options?: ComposeOptions<Checkbox, CheckboxStatics>
): Promise<FASTElementDefinition<typeof Checkbox>> {
    if (options?.statics) {
        if (!ds.statics.has(CheckboxStatics.checked)) {
            ds.statics.set(
                CheckboxStatics.checked,
                options.statics[CheckboxStatics.checked]
            );
        }

        if (!ds.statics.has(CheckboxStatics.indeterminate)) {
            ds.statics.set(
                CheckboxStatics.indeterminate,
                options.statics[CheckboxStatics.indeterminate]
            );
        }
    }

    const styles = ds.assembleStyles(defaultStyles, checkboxDocumentation.structure, checkboxSelectors, options);

    return FASTElementDefinition.compose(Checkbox, {
        name: `${ds.prefix}-checkbox`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
