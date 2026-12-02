import { FASTElementDefinition } from "@microsoft/fast-element";
import { searchDocumentation, searchSelectors } from "@adaptive-web/components-foundation";
import { ComposeOptions, DesignSystem } from "../../design-system.js";
import { componentBaseStyles } from "../../styles/styles.js";
import { Search } from "./search.js";
import { aestheticStyles, templateStyles } from "./search.styles.js";
import { template } from "./search.template.js";

const defaultStyles = [componentBaseStyles, templateStyles, aestheticStyles];

/**
 * @public
 */
export function composeSearch(
    ds: DesignSystem,
    options?: ComposeOptions<Search>
): Promise<FASTElementDefinition<typeof Search>> {
    const styles = ds.assembleStyles(defaultStyles, searchDocumentation.structure, searchSelectors, options);

    return FASTElementDefinition.compose(Search, {
        name: `${ds.prefix}-search`,
        template: options?.template?.(ds) ?? template(ds),
        styles,
        registry: ds.registry,
        elementOptions: options?.elementOptions,
        shadowOptions: options?.shadowOptions
    });
}
