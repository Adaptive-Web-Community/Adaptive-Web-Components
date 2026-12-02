import { FASTElementDefinition } from "@microsoft/fast-element";
import { sliderLabelDocumentation, sliderLabelSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { SliderLabel } from "./slider-label.js";
import { aestheticStyles, templateStyles } from "./slider-label.styles.js";
import { template } from "./slider-label.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeSliderLabel(
    ds: DesignSystem,
    options?: ComposeOptions<SliderLabel>
): Promise<FASTElementDefinition<typeof SliderLabel>> {
    const styles = ds.assembleStyles(defaultStyles, sliderLabelDocumentation.structure, sliderLabelSelectors, options);

    return FASTElementDefinition.compose(SliderLabel, {
        name: `${ds.prefix}-slider-label`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
