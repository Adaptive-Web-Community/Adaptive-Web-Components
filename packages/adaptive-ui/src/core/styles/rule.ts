import type { Contract, ContractConditionProperties } from "../documentation/contract.js";
import type { Structure, StructurePartId } from "../documentation/structure.js";
import type { InteractiveState } from "../interactive.js";
import type { StyleProperties } from "./properties.js";
import type { Treatment } from "./treatment.js";
import type { TreatmentRef } from "./treatment-token.js";

/**
 * A condition match: `true` or `false` for a boolean condition, or a value id for an enumerated one.
 *
 * `false` is the negation of the condition. An output decides how to write that.
 *
 * @public
 */
export type ConditionMatch<TContract extends Contract = Contract> = {
    readonly [TProperty in ContractConditionProperties<TContract> as TProperty["id"]]?: TProperty extends {
        readonly kind: "enum";
        readonly enumValues: readonly (infer TValue extends { readonly id: string })[];
    }
        ? TValue["id"]
        : TProperty extends { readonly kind: "enum" }
          ? string
          : boolean;
};

/**
 * Where a rule applies: a part, the conditions, and the interactive state. No output syntax.
 *
 * @public
 */
export interface StyleRuleTarget<TPart extends string = string, TContract extends Contract = Contract> {
    /**
     * The part id the rule applies to. The context when omitted. `*` applies to every part, which an output writes in its own way.
     */
    readonly part?: TPart | "*";

    /**
     * Contract conditions matched on the context.
     */
    readonly conditions?: ConditionMatch<TContract>;

    /**
     * Contract conditions matched on the part.
     */
    readonly partConditions?: ConditionMatch<TContract>;

    /**
     * Match only when the component is interactive (`true`) or when it is not (`false`).
     */
    readonly interactive?: boolean;

    /**
     * An interactive state matched on the part, while the treatment's own state may be the context's (see {@link StyleRuleTarget.stateOnContext}).
     */
    readonly partState?: InteractiveState;

    /**
     * Match the treatment's state on the context, and apply the declarations to the part.
     */
    readonly stateOnContext?: boolean;

    /**
     * Do not combine this rule with the component's interactive gating.
     *
     * @remarks
     * For a part that shows focus when the component is disabled, such as a menu item.
     *
     * @beta
     */
    readonly ignoreInteractivity?: boolean;
}

/**
 * A rule of the styles of a component: the treatments and the properties that apply to a target. The properties are applied after the
 * treatments.
 *
 * @public
 */
export interface StyleRule<TPart extends string = string, TContract extends Contract = Contract> {
    /**
     * The target of the rule. The context when it isn't given.
     */
    readonly target?: StyleRuleTarget<TPart, TContract>;

    /**
     * The treatments of the rule, applied in order: refs to treatment tokens of the library, which the renderer reads, or treatments
     * written in place.
     */
    readonly treatments?: readonly (TreatmentRef | Treatment)[];

    /**
     * The properties of the rule, applied after the treatments.
     */
    readonly properties?: StyleProperties;

    /**
     * @deprecated Use `treatments`. They are applied before `treatments`.
     */
    readonly styles?: Treatment | readonly Treatment[];
}

/**
 * The rules of the styles of a component.
 *
 * @public
 */
export type StyleRules<TPart extends string = string, TContract extends Contract = Contract> = readonly StyleRule<TPart, TContract>[];

/**
 * Style rules for one documentation record. A part id is a part of its structure, and a condition is a condition of its contract.
 * Any other id is an error.
 *
 * @public
 */
export type StyleRulesFor<TDoc extends { readonly structure: Structure; readonly contract: Contract }> = StyleRules<
    StructurePartId<TDoc["structure"]>,
    TDoc["contract"]
>;

/**
 * Style rules whose part and condition ids are those of a structure and a contract.
 *
 * @param structure - The structure, for its part ids
 * @param contract - The contract, for its condition ids
 * @param rules - The rules
 * @returns The rules
 *
 * @public
 */
export function defineStyleRules<TStructure extends Structure, TContract extends Contract>(
    structure: TStructure,
    contract: TContract,
    rules: StyleRules<StructurePartId<TStructure>, TContract>,
): StyleRules<StructurePartId<TStructure>, TContract> {
    void structure;
    void contract;
    return rules;
}
