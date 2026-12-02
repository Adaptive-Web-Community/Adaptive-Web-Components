/**
 * The names and signatures of what Adaptive UI had for styles before, for the beta of 1.0 to be an easier step from 0.14.
 *
 * @remarks
 * Everything here is deprecated and will be removed before 1.0, see MIGRATION.md. Why: `docs/decisions/0002-deprecated-names-for-the-beta.md`.
 */
import type { Contract } from "../documentation/contract.js";
import type { Structure } from "../documentation/structure.js";
import type { SelectorParameters } from "./css/selector.js";
import type {
    CssConditionSelector,
    CssConditionSelectors,
    CssConditionSelectorsFor,
    CssCursor,
    CssPartSelectors,
    CssPartSelectorsFor,
    CssSelectors,
    CssSelectorsDocumentation,
    CssSelectorsFor,
} from "./css/selectors.js";
import type { StyleProperties } from "./properties.js";
import type { StyleRuleTarget } from "./rule.js";
import type { Treatment } from "./treatment.js";

/**
 * @deprecated Use {@link StyleRuleTarget}.
 * @public
 */
export type StyleModuleTarget = StyleRuleTarget;

/**
 * @deprecated Use {@link SelectorParameters}.
 * @public
 */
export type StyleModuleEvaluateParameters = SelectorParameters;

/**
 * @deprecated Use {@link Treatment}, an object.
 * @public
 */
export type Styles = Treatment;

/**
 * @deprecated Write a {@link Treatment} as an object: `{ name, properties }`, or `{ name, treatments, properties }`.
 * @public
 */
export const Styles = {
    /**
     * @deprecated Use `{ name, properties }`.
     */
    fromProperties: (properties: StyleProperties, name?: string): Treatment => ({ name, properties }),

    /**
     * @deprecated Use `{ name, treatments, properties }`.
     */
    compose: (treatments: readonly Treatment[], properties?: StyleProperties, name?: string): Treatment => ({ name, treatments, properties }),
};

/**
 * @deprecated Use {@link CssSelectorsDocumentation}.
 * @public
 */
export type DocumentationForBinding = CssSelectorsDocumentation;

/**
 * @deprecated Use {@link CssConditionSelectorsFor}.
 * @public
 */
export type BindingConditionSelectorsFor<TContract extends Contract> = CssConditionSelectorsFor<TContract>;

/**
 * @deprecated Use {@link CssPartSelectorsFor}.
 * @public
 */
export type BindingPartSelectorsFor<TStructure extends Structure> = CssPartSelectorsFor<TStructure>;

/**
 * @deprecated Use {@link CssSelectorsFor}.
 * @public
 */
export type PlatformBindingFor<TDoc extends CssSelectorsDocumentation> = CssSelectorsFor<TDoc>;

/**
 * @deprecated Use {@link CssConditionSelectors}.
 * @public
 */
export type BindingConditionSelectors = CssConditionSelectors;

/**
 * @deprecated Use {@link CssPartSelectors}.
 * @public
 */
export type BindingPartSelectors = CssPartSelectors;

/**
 * @deprecated Use {@link CssConditionSelector}.
 * @public
 */
export type BindingConditionSelector = CssConditionSelector;

/**
 * @deprecated Use {@link CssCursor}.
 * @public
 */
export type BindingCursor<TParts extends CssPartSelectors = CssPartSelectors> = CssCursor<TParts>;

/**
 * @deprecated Use {@link CssSelectors}. A selector map is the CSS output, not a binding other outputs share.
 * @public
 */
export type PlatformBinding<
    TConditions extends CssConditionSelectors = CssConditionSelectors,
    TParts extends CssPartSelectors = CssPartSelectors,
> = CssSelectors<TConditions, TParts>;
