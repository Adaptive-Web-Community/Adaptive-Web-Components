import { type Contract, type ContractOwnConditionProperties, isConditionProperty, resolveContract } from "../../documentation/contract.js";
import type { IdentitySection } from "../../documentation/identity.js";
import type { ComponentPartId, Structure, StructurePartId } from "../../documentation/structure.js";
import { InteractiveState } from "../../interactive.js";

/**
 * A documentation record with the structure and contract a CSS selector map is typed from.
 *
 * @public
 */
export type CssSelectorsDocumentation = IdentitySection & {
    readonly structure: Structure;
    readonly contract: Contract;
};

/**
 * The selector of one condition: one selector, or for an enumerated condition one for each value id.
 *
 * @public
 */
export type CssConditionSelectorFor<TProperty> = TProperty extends {
    readonly kind: "enum";
    readonly enumValues: readonly (infer TValue extends { readonly id: string })[];
}
    ? { readonly [K in TValue["id"]]: string }
    : TProperty extends { readonly kind: "enum" }
      ? CssConditionSelector
      : string;

/**
 * CSS selectors for the conditions a contract adds, one entry per condition (see {@link ContractProperty.asCondition}).
 *
 * @remarks
 * The conditions of the included contracts are not here: their selectors are defined once, with the included documentation, and
 * {@link resolveCssSelectors} adds them. A component can't define them again.
 *
 * @public
 */
export type CssConditionSelectorsFor<TContract extends Contract> = {
    readonly [TProperty in ContractOwnConditionProperties<TContract> as TProperty["id"]]: CssConditionSelectorFor<TProperty>;
};

/**
 * CSS selectors for the parts of a structure, one selector per part id.
 *
 * @remarks
 * A slot has none: it is not a part id, and its content is the consumer's. A part that is an instance of another component has none either:
 * that component defines the selectors of its own parts. See docs/decisions/0033-a-component-part-has-no-selector.md.
 *
 * @public
 */
export type CssPartSelectorsFor<TStructure extends Structure> = {
    readonly [K in Exclude<StructurePartId<TStructure>, ComponentPartId<TStructure>>]: string;
};

/**
 * A condition selector: one selector, or a selector for each value of an enumerated condition.
 *
 * @public
 */
export type CssConditionSelector = string | Record<string, string>;

/**
 * Condition id to CSS selector map.
 *
 * @public
 */
export type CssConditionSelectors = Record<string, CssConditionSelector>;

/**
 * Part id to CSS selector map.
 *
 * @public
 */
export type CssPartSelectors = Record<string, string>;

/**
 * CSS selectors for the interactive states of a component.
 *
 * @public
 */
export type InteractivityDefinition = {
    /**
     * The selector of a state, when it isn't the default (`:hover`, `:active`, `:focus-visible`). The rest and the disabled state have no default.
     */
    [key in InteractiveState]?: string;
} & {
    /**
     * The selector of the component when it is interactive, such as `:not([disabled])`.
     *
     * @remarks
     * Combined with the hover, active, and focus selectors so those styles apply only when the component is interactive.
     */
    interactive?: string;
};

/**
 * Common {@link InteractivityDefinition} patterns.
 *
 * @public
 */
export const Interactivity = {
    /**
     * Interactive or disabled from the `disabled` attribute, as a form control is.
     */
    disabledAttribute: {
        interactive: ":not([disabled])",
        disabled: "[disabled]",
    } as InteractivityDefinition,

    /**
     * Interactive or disabled from a `disabled` class.
     */
    disabledClass: {
        interactive: ":not(.disabled)",
        disabled: ".disabled",
    } as InteractivityDefinition,

    /**
     * Interactive when it has an `href`, and never disabled, as an `<a>` is plain text without one.
     */
    hrefAttribute: {
        interactive: "[href]",
    } as InteractivityDefinition,

    /**
     * Always interactive, and never disabled, as a card or a list item that cannot be disabled.
     */
    always: {
        interactive: "",
    } as InteractivityDefinition,

    /**
     * Never interactive and never disabled: a static element, such as body text or a heading.
     *
     * @remarks
     * An explicit value for the default.
     */
    never: {
    } as InteractivityDefinition,
} as const;

/**
 * Where CSS draws the focus indicator, and where it resets the platform's own indicator. Parts are part ids.
 *
 * @public
 */
export interface CssFocusTarget<TPart extends string = string> {
    /**
     * The part id the indicator or the reset applies to. The context when omitted.
     */
    readonly part?: TPart;

    /**
     * Match the state on the context while the declarations apply to the part.
     */
    readonly stateOnContext?: boolean;

    /**
     * Do not combine this target with the interactive selector.
     */
    readonly ignoreInteractivity?: boolean;

    /**
     * The focus selector when it isn't `:focus-visible`, such as `:focus-within`.
     */
    readonly focus?: string;
}

/**
 * The focus indicator and the reset of the platform's own indicator.
 *
 * @public
 */
export interface FocusDefinition<TParts extends CssPartSelectors = CssPartSelectors> {
    /**
     * Where the focus indicator is drawn.
     */
    readonly focusTarget: CssFocusTarget<keyof TParts & string>;

    /**
     * Where the platform's own indicator is reset, such as a native control.
     */
    readonly resetTarget?: CssFocusTarget<keyof TParts & string>;
}

/**
 * Common {@link FocusDefinition} patterns. The parts are part ids.
 *
 * @public
 */
export const Focus = {
    /**
     * The context accepts focus and shows the indicator.
     */
    contextFocused: () => {
        return {
            focusTarget: {
                ignoreInteractivity: true,
            },
        } as FocusDefinition<any>;
    },

    /**
     * The context accepts focus, and a part shows the indicator.
     *
     * @param indicatorPart - The part id of the indicator.
     */
    contextChildFocused: <TParts extends Record<string, unknown>>(indicatorPart: keyof TParts & string) => {
        return {
            focusTarget: {
                stateOnContext: true,
                part: indicatorPart,
                ignoreInteractivity: true,
            },
            resetTarget: {
                ignoreInteractivity: true,
            },
        } as FocusDefinition;
    },

    /**
     * A part accepts focus and shows the indicator.
     *
     * @param part - The part id.
     */
    partFocused: <TParts extends Record<string, unknown>>(part: keyof TParts & string) => {
        return {
            focusTarget: {
                part,
                ignoreInteractivity: true,
            },
        } as FocusDefinition;
    },

    /**
     * A part accepts focus, and an ancestor part shows the indicator.
     *
     * @param indicatorPart - The part id of the indicator.
     * @param focusablePart - The part id that accepts focus.
     */
    partWithin: <TParts extends Record<string, unknown>>(indicatorPart: keyof TParts & string, focusablePart: keyof TParts & string) => {
        return {
            focusTarget: {
                part: indicatorPart,
                focus: ":focus-within",
                ignoreInteractivity: true,
            },
            resetTarget: {
                part: focusablePart,
                ignoreInteractivity: true,
            },
        } as FocusDefinition;
    },
} as const;

/**
 * The CSS cursor of an interactive component, on a part id.
 *
 * @public
 */
export interface CssCursor<TParts extends CssPartSelectors = CssPartSelectors> {
    /**
     * The part id that shows the cursor. The focus target's part when omitted.
     */
    readonly part?: keyof TParts & string;

    /**
     * The CSS cursor keyword, such as `pointer` or `text`. `pointer` when omitted.
     */
    readonly cursorType?: string;
}

/**
 * Maps structure part ids and contract condition ids to CSS selectors, and says how CSS matches interactive, focus, and cursor.
 *
 * @remarks
 * This is the CSS output's map. Another output, such as one that merges a style onto each part, does not have one.
 * The parts of `focus` and `cursor` are part ids. The renderer resolves them through `partSelectors`.
 *
 * @public
 */
export interface CssSelectors<
    TConditions extends CssConditionSelectors = CssConditionSelectors,
    TParts extends CssPartSelectors = CssPartSelectors,
> {
    /**
     * Selector of self, the component, which is the top of the structure.
     *
     * @remarks
     * `:host` when omitted. {@link makeSelector} applies that while it builds a selector, and leaves this field omitted. The selector is the shadow host. A class name is whatever a selectors file writes here.
     */
    readonly selfSelector?: string;

    /**
     * Condition id to CSS selector (see {@link CssConditionSelectors}).
     */
    readonly conditionSelectors: TConditions;

    /**
     * Part id to CSS selector (see {@link CssPartSelectors}).
     */
    readonly partSelectors: TParts;

    /**
     * Selectors for interactive, hover, active, focus, and disabled.
     */
    readonly interactivity?: InteractivityDefinition;

    /**
     * Focus indicator and reset targets. Parts are part ids, as the presets of {@link Focus} write them.
     */
    readonly focus?: FocusDefinition<TParts>;

    /**
     * The cursor, or `false` to draw none.
     */
    readonly cursor?: CssCursor<TParts> | false;
}

/**
 * {@link CssSelectors} for one documentation record. `partSelectors` has one entry per part id of the structure, except a part that is an
 * instance of another component, and `conditionSelectors` one entry per condition of the contract. An extra key, or a missing one, is an
 * error, and an enumerated condition has one selector per value id.
 *
 * @public
 */
export type CssSelectorsFor<TDoc extends CssSelectorsDocumentation> = CssSelectors<
    CssConditionSelectorsFor<TDoc["contract"]>,
    CssPartSelectorsFor<TDoc["structure"]>
>;

/**
 * The CSS selectors of a documentation record with the selectors of what its contract includes added, so a condition that is defined
 * once, with the included documentation, applies to every component that includes it.
 *
 * @remarks
 * The included selectors are found by the id of the included documentation, as the documentation names them in {@link Contract.include}, so
 * the include is declared once. Only conditions are inherited: the parts, the interactivity, the focus and the cursor of an included
 * documentation belong to it.
 *
 * @param documentation - The documentation record of the component
 * @param selectors - The selectors of the component, with its own conditions
 * @param selectorsById - The selectors of every documentation record that can be included, by documentation id
 * @returns The selectors with the conditions of the included contracts, at any depth, added
 * @throws If an included documentation has no selectors, or none for one of its conditions, or the component defines one it includes
 *
 * @public
 */
export function resolveCssSelectors(
    documentation: { readonly id: string; readonly contract: Contract },
    selectors: CssSelectors,
    selectorsById: Readonly<Record<string, Pick<CssSelectors, "conditionSelectors"> | undefined>>,
): CssSelectors {
    const inherited: Record<string, CssConditionSelector> = {};

    const collect = (contract: Contract): void => {
        for (const included of contract.include ?? []) {
            collect(included.contract);
            const definitions = selectorsById[included.id]?.conditionSelectors;
            if (definitions === undefined) {
                throw new Error(`"${documentation.id}" includes "${included.id}", which has no selectors.`);
            }
            // Its own conditions: what it includes is defined by the documentation that it includes (collected above).
            const includedIds = new Set((included.contract.include ?? []).flatMap(nested => resolveContract(nested.contract).properties.map(property => property.id)));
            for (const property of included.contract.properties.filter(isConditionProperty).filter(property => !includedIds.has(property.id))) {
                const selector = definitions[property.id];
                if (selector === undefined) {
                    throw new Error(`The selectors of "${included.id}" have no condition "${property.id}", which "${documentation.id}" includes.`);
                }
                inherited[property.id] = selector;
            }
        }
    };
    collect(documentation.contract);

    for (const id of Object.keys(selectors.conditionSelectors)) {
        if (id in inherited) {
            throw new Error(`"${documentation.id}" defines the condition "${id}" that it includes; define it once, with the included documentation.`);
        }
    }

    return { ...selectors, conditionSelectors: { ...inherited, ...selectors.conditionSelectors } };
}
