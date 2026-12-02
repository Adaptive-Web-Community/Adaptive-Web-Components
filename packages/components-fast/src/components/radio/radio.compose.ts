import { FASTElementDefinition } from "@microsoft/fast-element";
import { radioDocumentation, radioSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles, svgIconStyles } from '../../styles/styles.js';
import { Radio } from "./radio.js";
import { aestheticStyles, templateStyles } from "./radio.styles.js";
import { RadioStatics, template } from "./radio.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, svgIconStyles, aestheticStyles];

/**
 * @public
 */
export function composeRadio(
    ds: DesignSystem,
    options?: ComposeOptions<Radio, RadioStatics>
): Promise<FASTElementDefinition<typeof Radio>> {
    if (options?.statics) {
        if (!ds.statics.has(RadioStatics.checked)) {
            ds.statics.set(
                RadioStatics.checked,
                options.statics[RadioStatics.checked]
            );
        }
    }

    const styles = ds.assembleStyles(defaultStyles, radioDocumentation.structure, radioSelectors, options);

    return FASTElementDefinition.compose(Radio, {
        name: `${ds.prefix}-radio`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
