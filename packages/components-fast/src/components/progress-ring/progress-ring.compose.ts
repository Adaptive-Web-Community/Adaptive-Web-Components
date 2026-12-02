import { FASTElementDefinition } from "@microsoft/fast-element";
import { progressRingDocumentation, progressRingSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { ProgressRing } from "./progress-ring.js";
import { aestheticStyles, templateStyles } from "./progress-ring.styles.js";
import { template } from "./progress-ring.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeProgressRing(
    ds: DesignSystem,
    options?: ComposeOptions<ProgressRing>
): Promise<FASTElementDefinition<typeof ProgressRing>> {
    const styles = ds.assembleStyles(defaultStyles, progressRingDocumentation.structure, progressRingSelectors, options);

    return FASTElementDefinition.compose(ProgressRing, {
        name: `${ds.prefix}-progress-ring`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
