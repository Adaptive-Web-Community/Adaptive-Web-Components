import { FASTElementDefinition } from "@microsoft/fast-element";
import { numberFieldDocumentation, numberFieldSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles, svgIconStyles } from '../../styles/styles.js';
import { NumberField } from "./number-field.js";
import { aestheticStyles, templateStyles } from "./number-field.styles.js";
import { NumberFieldStatics, template } from "./number-field.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, svgIconStyles, aestheticStyles];

/**
 * @public
 */
export function composeNumberField(
    ds: DesignSystem,
    options?: ComposeOptions<NumberField, NumberFieldStatics>
): Promise<FASTElementDefinition<typeof NumberField>> {
    if (options?.statics) {
        if (!ds.statics.has(NumberFieldStatics.stepDown)) {
            ds.statics.set(
                NumberFieldStatics.stepDown,
                options.statics[NumberFieldStatics.stepDown]
            );
        }

        if (!ds.statics.has(NumberFieldStatics.stepUp)) {
            ds.statics.set(
                NumberFieldStatics.stepUp,
                options.statics[NumberFieldStatics.stepUp]
            );
        }
    }

    const styles = ds.assembleStyles(defaultStyles, numberFieldDocumentation.structure, numberFieldSelectors, options);

    return FASTElementDefinition.compose(NumberField, {
        name: `${ds.prefix}-number-field`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
