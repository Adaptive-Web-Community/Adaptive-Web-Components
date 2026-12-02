import { isRef } from "design-token-library";
import { InteractiveState, isInteractiveSet } from "../../interactive.js";
import type { Structure } from "../../documentation/structure.js";
import { structureParts } from "../../documentation/structure.js";
import { isOnFill, onFillsOf, OnFillWithFill } from "../on-fill.js";
import { StyleProperties, StyleValues } from "../properties.js";
import { StyleRule, StyleRules, StyleRuleTarget } from "../rule.js";
import { Treatment, treatmentProperties } from "../treatment.js";
import { TreatmentRef, TreatmentResolver } from "../treatment-token.js";
import { CssRule, renderRules, TokenPropertiesResolver } from "./rules.js";
import { SelectorParameters } from "./selector.js";
import { CssConditionSelectors, CssFocusTarget, CssSelectors, Focus, FocusDefinition, Interactivity } from "./selectors.js";

/**
 * The treatments that the anatomy of a component applies, for the states that every component has the same way.
 *
 * @remarks
 * Expected to go with the update of the anatomy. These are a fixed list, and the renderer has code for where each applies and for its
 * state. The direction is that a treatment says its states itself (`{ focus: ... }`, `{ disabled: ... }`), the anatomy names its
 * targets (the focus target, the reset target) as an open set, and a rule targets one of them, so these become ordinary rules that a
 * system adds before those of each component.
 *
 * @beta
 */
export interface AnatomyTreatments {
    /**
     * Applied where a component that can be disabled is disabled: to the context, or to all of it when the focus is on a part, so the
     * indicator (usually the `not-allowed` cursor) doesn't show over the empty space between the parts.
     */
    readonly disabled?: TreatmentRef;

    /**
     * Applied to the focus target in the focus state, the focus indicator.
     */
    readonly focusIndicator?: TreatmentRef;

    /**
     * Applied to the reset target in the focus state, which takes the focus but doesn't show it.
     */
    readonly focusReset?: TreatmentRef;
}

/**
 * What the style rules of a component are rendered with.
 *
 * @public
 */
export interface StyleRulesOptions {
    /**
     * Gets the custom properties of a token that a value refers to, see {@link libraryTokenProperties}.
     */
    readonly tokens: TokenPropertiesResolver;

    /**
     * Gets the treatment of a ref that a rule refers to, see {@link libraryTreatments}.
     */
    readonly treatments: TreatmentResolver;

    /**
     * The structure, for the part that indicates focus when the selector map doesn't say.
     */
    readonly structure?: Structure;

    /**
     * Part and condition ids mapped to CSS selectors, and the interactive, focus, and cursor selectors.
     */
    readonly selectors?: CssSelectors;

    /**
     * The treatments that the anatomy applies.
     *
     * @remarks
     * Expected to go with the update of the anatomy, see {@link AnatomyTreatments}.
     *
     * @beta
     */
    readonly anatomyTreatments?: AnatomyTreatments;
}

// The properties of a treatment in the focus state only: the focus of a set, or the value itself.
function inFocus(treatment: Treatment): StyleProperties {
    const properties: StyleProperties = {};
    for (const [key, value] of treatmentProperties(treatment)) {
        if (isOnFill(value)) {
            throw new Error(`The ${key} of a treatment of the focus is a value on a fill, which has no focus state of its own`);
        }
        const focus = isInteractiveSet(value) ? value.focus : value;
        if (focus !== undefined && focus !== null && focus !== "") {
            properties[key] = { focus };
        }
    }
    return properties;
}

const defaultStateSelectors: Partial<Record<InteractiveState, string>> = {
    hover: ":hover",
    active: ":active",
    focus: ":focus-visible",
};

function partSelector(selectors: CssSelectors, part: string | undefined, of: string): string | undefined {
    if (part === undefined || part === "*") {
        return part;
    }
    const selector = selectors.partSelectors[part];
    if (selector === undefined) {
        throw new Error(`Part "${part}" of ${of} has no CSS selector.`);
    }
    return selector;
}

function conditionSelector(selectors: CssConditionSelectors, id: string, value: string | boolean): string {
    const entry = selectors[id];
    if (entry === undefined) {
        throw new Error(`Condition "${id}" has no CSS selector.`);
    }
    if (typeof value === "boolean") {
        if (typeof entry !== "string") {
            throw new Error(`Condition "${id}" is enumerated; name one of its values.`);
        }
        return value ? entry : `:not(${entry})`;
    }
    if (typeof entry === "string" || entry[value] === undefined) {
        throw new Error(`Condition "${id}" has no CSS selector for "${value}".`);
    }
    return entry[value];
}

function joinedConditions(selectors: CssSelectors, match: StyleRuleTarget["conditions"]): string {
    if (match === undefined) {
        return "";
    }
    return Object.entries(match).map(([id, value]) => conditionSelector(selectors.conditionSelectors, id, value as string | boolean)).join("");
}

// The focus of the selector map, or of the first part that indicates focus.
function focusOf(structure: Structure | undefined, selectors: CssSelectors): FocusDefinition | undefined {
    if (selectors.focus !== undefined) {
        return selectors.focus;
    }
    if (structure === undefined) {
        return undefined;
    }
    const indicators: (string | undefined)[] = [
        ...(structure.indicatesFocus ? [undefined] : []),
        ...structureParts(structure).filter(({ part }) => part.indicatesFocus).map(({ id }) => id),
    ];
    if (indicators.length > 1) {
        const name = (id: string | undefined): string => (id === undefined ? "the context" : `"${id}"`);
        console.warn(`Structure has more than one place that indicates focus; the focus is on ${name(indicators[0])}, not ${indicators.slice(1).map(name).join(", ")}.`);
    }
    if (indicators.length === 0) {
        return undefined;
    }
    return indicators[0] === undefined ? Focus.contextFocused() : Focus.partFocused(indicators[0]);
}

function focusParameters(selectors: CssSelectors, target: CssFocusTarget): SelectorParameters {
    const interactivity = { ...selectors.interactivity, ...(target.ignoreInteractivity ? Interactivity.always : {}) };
    return {
        ...interactivity,
        ...(target.focus !== undefined ? { focus: target.focus } : {}),
        context: selectors.contextSelector,
        part: partSelector(selectors, target.part, "the focus"),
        stateOnContext: target.stateOnContext,
        ignoreInteractivity: target.ignoreInteractivity,
    };
}

// The disabled treatment, the cursor, the focus reset, and the focus indicator, already resolved to selectors.
function stateRules(
    structure: Structure | undefined,
    selectors: CssSelectors,
    treatments: AnatomyTreatments,
    resolve: TreatmentResolver,
): { properties: Map<string, StyleValues>; params: SelectorParameters }[] {
    const rules: { properties: Map<string, StyleValues>; params: SelectorParameters }[] = [];
    const { interactivity, cursor } = selectors;
    const focus = focusOf(structure, selectors);
    const context = selectors.contextSelector;

    if (treatments.disabled && interactivity?.disabled !== undefined) {
        // The focus on the context keeps the disabled state there; otherwise it covers every part, so the cursor isn't lost between them.
        const part = focus?.focusTarget.part ? "*" : undefined;
        rules.push({
            properties: treatmentProperties(resolve(treatments.disabled)),
            params: { ...interactivity, context, contextCondition: interactivity.disabled, part },
        });
    }

    if (interactivity?.interactive !== undefined && cursor !== false) {
        const partId = typeof cursor === "object" ? cursor.part ?? focus?.focusTarget.part : focus?.focusTarget.part;
        const part = partSelector(selectors, partId, "the cursor");
        const cursorType = (typeof cursor === "object" ? cursor.cursorType : undefined) ?? "pointer";
        if (part !== undefined || focus) {
            rules.push({
                properties: treatmentProperties({ properties: { cursor: cursorType } }),
                params: { ...interactivity, context, contextCondition: interactivity.interactive, part },
            });
        }
    }

    if (focus) {
        if (treatments.focusReset && focus.resetTarget) {
            rules.push({
                properties: treatmentProperties({ properties: inFocus(resolve(treatments.focusReset)) }),
                params: focusParameters(selectors, focus.resetTarget),
            });
        }
        if (treatments.focusIndicator) {
            rules.push({
                properties: treatmentProperties({ properties: inFocus(resolve(treatments.focusIndicator)) }),
                params: focusParameters(selectors, focus.focusTarget),
            });
        }
    }

    return rules;
}

function resolveTarget(target: StyleRuleTarget | undefined, selectors: CssSelectors | undefined): SelectorParameters {
    const interactivity = { ...selectors?.interactivity, ...(target?.ignoreInteractivity ? Interactivity.always : {}) };
    if (selectors === undefined) {
        if (target?.part !== undefined || target?.conditions !== undefined || target?.partConditions !== undefined || target?.interactive !== undefined || target?.partState !== undefined) {
            throw new Error("A rule that names a part, a condition, or an interactive state needs CSS selectors.");
        }
        return { ...interactivity, stateOnContext: target?.stateOnContext, ignoreInteractivity: target?.ignoreInteractivity };
    }

    let part = partSelector(selectors, target?.part, "a style rule");
    const context = selectors.contextSelector;
    if (context !== undefined && part !== undefined && context === part) {
        part = undefined;
    }

    const gate = selectors.interactivity?.interactive;
    const interactive = target?.interactive === true ? (gate ?? "") : target?.interactive === false && gate ? `:not(${gate})` : "";
    const contextCondition = `${interactive}${joinedConditions(selectors, target?.conditions)}`;
    const stateSelector = target?.partState === undefined ? "" : selectors.interactivity?.[target.partState] || defaultStateSelectors[target.partState] || "";
    const partCondition = `${joinedConditions(selectors, target?.partConditions)}${stateSelector}`;

    return {
        ...interactivity,
        context,
        ...(contextCondition !== "" ? { contextCondition } : {}),
        ...(part !== undefined ? { part } : {}),
        ...(partCondition !== "" ? { partCondition } : {}),
        stateOnContext: target?.stateOnContext,
        ignoreInteractivity: target?.ignoreInteractivity,
    };
}

// The treatment of a rule, with the treatments it refers to, after those it gives by the deprecated name `styles`.
function treatmentOf(rule: StyleRule, resolve: TreatmentResolver): Treatment {
    const styles: readonly Treatment[] = rule.styles === undefined ? [] : isTreatmentList(rule.styles) ? rule.styles : [rule.styles];
    const treatments = (rule.treatments ?? []).map(treatment => (isWrittenInPlace(treatment) ? treatment : resolve(treatment)));
    return { treatments: [...styles, ...treatments], properties: rule.properties };
}

// A treatment written in place isn't a ref; a ref to a treatment token, and to a group that stands for its root, is.
function isWrittenInPlace(treatment: TreatmentRef | Treatment): treatment is Treatment {
    return !isRef(treatment);
}

function isTreatmentList(styles: Treatment | readonly Treatment[]): styles is readonly Treatment[] {
    return Array.isArray(styles);
}

// The properties of each rule, after the disabled, cursor, and focus rules, with the target resolved through the CSS selectors.
function effectiveRules(
    styleRules: StyleRules,
    options: Pick<StyleRulesOptions, "treatments" | "structure" | "selectors" | "anatomyTreatments">
): { properties: Map<string, StyleValues>; params: SelectorParameters }[] {
    const { treatments, structure, selectors, anatomyTreatments = {} } = options;
    const leading = selectors ? stateRules(structure, selectors, anatomyTreatments, treatments) : [];
    const authored = styleRules.map(rule => ({
        properties: treatmentProperties(treatmentOf(rule, treatments)),
        params: resolveTarget(rule.target, selectors),
    }));
    return [...leading, ...authored];
}

/**
 * Renders the style rules of a component as rules of CSS, after the disabled, cursor, and focus rules.
 *
 * @remarks
 * Those rules add the disabled treatment where the component can be disabled, a pointer cursor (or the cursor the selectors name) where it is
 * interactive, and the focus reset and the focus indicator where it has focus, in that order and before the style rules. A part id and a
 * condition id are resolved through the CSS selectors. A part whose selector is the context selector is the context itself.
 *
 * @param styleRules - The style rules of the component
 * @param options - The tokens, the treatments the rules refer to, the structure, the CSS selectors, and the treatments the states apply
 * @returns The rules of CSS
 *
 * @public
 */
export function renderStyleRules(styleRules: StyleRules, options: StyleRulesOptions): CssRule[] {
    return effectiveRules(styleRules, options).flatMap(({ properties, params }) => renderRules(properties, params, options.tokens));
}

/**
 * Gets the values on a fill of the style rules of a component, each with its fill, for the CSS of the tokens, see {@link onFillCSS}.
 *
 * @param styleRules - The style rules of the component
 * @param options - The treatments the rules refer to, the structure, the CSS selectors, and the treatments the states apply
 * @returns The values on a fill
 *
 * @public
 */
export function styleRulesOnFills(
    styleRules: StyleRules,
    options: Pick<StyleRulesOptions, "treatments" | "structure" | "selectors" | "anatomyTreatments">
): OnFillWithFill[] {
    return effectiveRules(styleRules, options).flatMap(({ properties }) => onFillsOf(properties));
}
