import { isRef, Library, pathOf } from "design-token-library";
import { InteractiveState, isInteractiveSet } from "../../interactive.js";
import type { Structure } from "../../documentation/structure.js";
import { structureParts } from "../../documentation/structure.js";
import { contentStyleProperties, StyleProperties, StyleValue, StyleValues } from "../properties.js";
import { StyleRule, StyleRules, StyleRuleTarget } from "../rule.js";
import { Treatment, treatmentProperties } from "../treatment.js";
import { TreatmentRef, TreatmentResolver } from "../treatment-token.js";
import { assignFillStates, contextFillOf, FillAssignments, renderAboveRules, RenderedRules, renderElementRules, TokenPropertiesResolver, uniqueOnFills } from "./rules.js";
import { SelectorAbove, SelectorParameters } from "./selector.js";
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
        context: selectors.selfSelector,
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
): EffectiveRule[] {
    const rules: EffectiveRule[] = [];
    const { interactivity, cursor } = selectors;
    const focus = focusOf(structure, selectors);
    const context = selectors.selfSelector;

    if (treatments.disabled && interactivity?.disabled !== undefined) {
        // The focus on the context keeps the disabled state there; otherwise it covers every part, so the cursor isn't lost between them.
        const part = focus?.focusTarget.part ? "*" : undefined;
        rules.push({
            properties: treatmentProperties(resolve(treatments.disabled)),
            params: { ...interactivity, context, contextCondition: interactivity.disabled, part },
            ...(part !== undefined && { part }),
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
                ...(partId !== undefined && { part: partId }),
            });
        }
    }

    if (focus) {
        if (treatments.focusReset && focus.resetTarget) {
            rules.push({
                properties: treatmentProperties({ properties: inFocus(resolve(treatments.focusReset)) }),
                params: focusParameters(selectors, focus.resetTarget),
                ...partOf(selectors, focus.resetTarget.part),
            });
        }
        if (treatments.focusIndicator) {
            rules.push({
                properties: treatmentProperties({ properties: inFocus(resolve(treatments.focusIndicator)) }),
                params: focusParameters(selectors, focus.focusTarget),
                ...partOf(selectors, focus.focusTarget.part),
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
    const context = selectors.selfSelector;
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

// The treatment of a rule: the treatments it refers to, resolved, and the properties it sets.
function treatmentOf(rule: StyleRule, resolve: TreatmentResolver): Treatment {
    const treatments = (rule.treatments ?? []).map(treatment => (isWrittenInPlace(treatment) ? treatment : resolve(treatment)));
    return { treatments, properties: rule.properties };
}

// A treatment written in place isn't a ref; a ref to a treatment token, and to a group that stands for its root, is.
function isWrittenInPlace(treatment: TreatmentRef | Treatment): treatment is Treatment {
    return !isRef(treatment);
}

// A rule with its properties, its target resolved through the CSS selectors, and the id of its part: none for the context, `*` for every part.
interface EffectiveRule {
    readonly properties: Map<string, StyleValues>;
    readonly params: SelectorParameters;
    readonly part?: string;
    // An authored rule, which can set the fill of its part for what is on it, with the conditions it matches on the context.
    readonly authored?: boolean;
    readonly conditions?: StyleRuleTarget["conditions"];
    /**
     * The part presents as interactive. Omitted for a rule the anatomy adds, which keeps the states the selector map allows.
     */
    readonly presentsAsInteractive?: boolean;
}

// The id of a part, or none where its selector is the selector of the context itself.
function partOf(selectors: CssSelectors | undefined, part: string | undefined): { part?: string } {
    if (part === undefined || (part !== "*" && selectors?.selfSelector !== undefined && selectors.partSelectors[part] === selectors.selfSelector)) {
        return {};
    }
    return { part };
}

// The properties of each rule, after the disabled, cursor, and focus rules, with the target resolved through the CSS selectors.
function effectiveRules(
    styleRules: StyleRules,
    options: Pick<StyleRulesOptions, "treatments" | "structure" | "selectors" | "anatomyTreatments">
): EffectiveRule[] {
    const { treatments, structure, selectors, anatomyTreatments = {} } = options;
    const leading = selectors ? stateRules(structure, selectors, anatomyTreatments, treatments) : [];
    const authored = styleRules.map(rule => ({
        properties: treatmentProperties(treatmentOf(rule, treatments)),
        params: resolveTarget(rule.target, selectors),
        ...partOf(selectors, rule.target?.part),
        authored: true,
        presentsAsInteractive: partIsInteractive(structure, rule.target?.part),
        ...(rule.target?.conditions !== undefined && { conditions: rule.target.conditions }),
    }));
    return [...leading, ...authored];
}

// The part presents as interactive: its own flag, or the part it is in when it doesn't say, and the component's omitted value is not interactive.
// `true` presents as interactive even when the part it is in does not. The context, `*`, and a part the structure doesn't have use the component's value.
function partIsInteractive(structure: Structure | undefined, partId: string | undefined): boolean {
    if (structure === undefined || partId === undefined || partId === "*") {
        return structure?.interactive === true;
    }
    const parts = new Map(structureParts(structure).map(part => [part.id, part]));
    const visit = (id: string | undefined): boolean => {
        if (id === undefined) {
            return structure.interactive === true;
        }
        const node = parts.get(id);
        if (node === undefined) {
            return structure.interactive === true;
        }
        if (node.part.interactive === true) {
            return true;
        }
        if (node.part.interactive === false) {
            return false;
        }
        return visit(node.parent);
    };
    return visit(partId);
}

// The parent of each part, where a part at the top of the structure is in the context. A part that the structure doesn't have has none.
function parentsOf(structure: Structure | undefined): Map<string, string | undefined> {
    return new Map((structure === undefined ? [] : structureParts(structure)).map(({ id, parent }) => [id, parent]));
}

// The rules that set a fill that can be a context, by part, `undefined` for the context.
function fillRulesOf(rules: readonly EffectiveRule[], tokens: TokenPropertiesResolver): Map<string | undefined, { rule: EffectiveRule; fill: Library.Ref<unknown, never> }[]> {
    const byPart = new Map<string | undefined, { rule: EffectiveRule; fill: Library.Ref<unknown, never> }[]>();
    for (const rule of rules) {
        if (rule.authored !== true || rule.part === "*") {
            continue;
        }
        const fill = contextFillOf(rule.properties, tokens);
        if (fill !== undefined) {
            byPart.set(rule.part, [...(byPart.get(rule.part) ?? []), { rule, fill }]);
        }
    }
    return byPart;
}

// The fill rules of the nearest part above a part that has any, up to the context, or none for the context itself and a part that has no parent.
function nearestFillRules(
    part: string | undefined,
    parents: Map<string, string | undefined>,
    fillRules: Map<string | undefined, { rule: EffectiveRule; fill: Library.Ref<unknown, never> }[]>
): { rule: EffectiveRule; fill: Library.Ref<unknown, never> }[] {
    if (part === undefined || part === "*" || !parents.has(part)) {
        return [];
    }
    let above = parents.get(part);
    for (;;) {
        const found = fillRules.get(above);
        if (found !== undefined) {
            return found;
        }
        if (above === undefined) {
            return [];
        }
        above = parents.get(above);
    }
}

// Whether a value refers to a token that depends on the color context.
function isContextualValue(value: StyleValues, tokens: TokenPropertiesResolver): boolean {
    return isContextualRef(value, tokens) || (isInteractiveSet(value) && Object.values(value).some(member => isContextualRef(member, tokens)));
}

function isContextualRef(value: unknown, tokens: TokenPropertiesResolver): boolean {
    return isRef(value) && tokens(pathOf(value)).contextual === true;
}

// The properties without the values of tokens that depend on the color context of those on a fill above, and without a set that has
// nothing else.
function withoutContextual(
    properties: ReadonlyMap<string, StyleValues>,
    onAbove: ReadonlyMap<string, StyleValues>,
    tokens: TokenPropertiesResolver
): Map<string, StyleValues> {
    const kept = new Map<string, StyleValues>();
    for (const [key, value] of properties) {
        if (!onAbove.has(key)) {
            kept.set(key, value);
            continue;
        }
        if (isContextualRef(value, tokens)) {
            continue;
        }
        if (isInteractiveSet<StyleValue>(value)) {
            const rest = Object.fromEntries(Object.entries(value).filter(([, member]) => !isContextualRef(member, tokens)));
            if (Object.keys(rest).length > 0) {
                kept.set(key, rest);
            }
            continue;
        }
        kept.set(key, value);
    }
    return kept;
}

// Whether two rules can match at once: they don't match a condition of the context on different values.
function canMatchAtOnce(a: EffectiveRule, b: EffectiveRule): boolean {
    const conditions: Record<string, unknown> = { ...a.conditions };
    return Object.entries(b.conditions ?? {}).every(([id, value]) => !(id in conditions) || conditions[id] === value);
}

// Joins two conditions on the context, once if one has the other.
function joinConditions(a: string | undefined, b: string | undefined): string | undefined {
    if (!a || !b) {
        return a || b;
    }
    return a.includes(b) ? a : b.includes(a) ? b : `${a}${b}`;
}

// The part above a rule, its selector with its conditions, where the rule that sets its fill has them, and the target with its conditions on
// the context as well.
function aboveOf(target: SelectorParameters, fillRule: EffectiveRule, selectors: CssSelectors | undefined): { params: SelectorParameters; above: Omit<SelectorAbove, "state"> } {
    const contextCondition = joinConditions(fillRule.params.contextCondition, target.contextCondition);
    const params = { ...target, ...(contextCondition !== undefined && { contextCondition }) };
    if (fillRule.part === undefined) {
        return { params, above: {} };
    }
    const part = partSelector(selectors ?? { partSelectors: {}, conditionSelectors: {} }, fillRule.part, "a style rule");
    return { params, above: { part: `${part}${fillRule.params.partCondition ?? ""}`, stateOnContext: fillRule.params.stateOnContext } };
}

interface RuleRender extends RenderedRules {
    /** The states of a fill, to be written on the part that owns the fill. */
    readonly assignments: { owner: EffectiveRule; assignments: FillAssignments }[];
}

// Renders a rule, with what it has on a fill: its content on its own fill, and what isn't on its own fill as the on-fill custom property.
// The fill's other states are assignments for the part that owns the fill.
function renderRule(
    rule: EffectiveRule,
    tokens: TokenPropertiesResolver,
    selectors: CssSelectors | undefined,
    parents: Map<string, string | undefined>,
    fillRules: Map<string | undefined, { rule: EffectiveRule; fill: Library.Ref<unknown, never> }[]>
): RuleRender {
    const properties = rule.properties;
    const ownFill = contextFillOf(properties, tokens);
    const above = nearestFillRules(rule.part, parents, fillRules).filter(({ rule: fillRule }) => canMatchAtOnce(rule, fillRule));
    const onAbove = new Map(
        Array.from(properties).filter(([key, value]) => (ownFill === undefined || !contentStyleProperties.has(key)) && isContextualValue(value, tokens))
    );
    const interactive = rule.presentsAsInteractive;
    if (above.length === 0 || onAbove.size === 0) {
        return { ...renderElementRules(properties, rule.params, tokens, { content: ownFill }, { interactive }), assignments: [] };
    }

    // Where a fill above is set without a condition, it is always under the part, so a value on it doesn't need the token itself. A set
    // keeps its values that aren't on a fill.
    const always = above.some(({ rule: fillRule }) => !fillRule.params.contextCondition && !fillRule.params.partCondition);
    const own = always ? withoutContextual(properties, onAbove, tokens) : properties;
    const rendered = [renderElementRules(own, rule.params, tokens, { content: ownFill }, { interactive })];
    const assignments: RuleRender["assignments"] = [];
    for (const { rule: fillRule, fill } of above) {
        const { params, above: part } = aboveOf(rule.params, fillRule, selectors);
        const aboveRules = renderAboveRules(onAbove, params, tokens, part, fill, { interactive });
        rendered.push(aboveRules);
        assignments.push({ owner: fillRule, assignments: aboveRules.assignments });
    }
    return {
        rules: rendered.flatMap(({ rules }) => rules),
        onFills: uniqueOnFills(rendered.flatMap(({ onFills }) => onFills)),
        assignments,
    };
}

/**
 * Renders the style rules of a component as rules of CSS, after the disabled, cursor, and focus rules, with the values on a fill that they
 * refer to.
 *
 * @remarks
 * Those rules add the disabled treatment where the component can be disabled, a pointer cursor (or the cursor the selectors name) where it is
 * interactive, and the focus reset and the focus indicator where it has focus, in that order and before the style rules. A part id and a
 * condition id are resolved through the CSS selectors. A part whose selector is the context selector is the context itself.
 *
 * A fill is the color context of what is on it. A value of a token that depends on the color context is made on a fill, `--<token>-on-<fill>`:
 *
 * - The content of an element, its foreground, is on the background fill of its own rule.
 *
 * - The box of an element, like its borders and its outline, and the content of a rule without a background fill, are on the fill of the
 *   nearest part above it in the structure that has a rule with a background fill, up to the context. The element refers to
 *   `--<token>-on-<fill>`. The part that owns the fill sets that custom property to the value of each state it has, so what is on the fill
 *   changes with the fill.
 *
 * A background fill that isn't a token that can be the context, like a gradient, isn't the context of what is on it. Without a fill, a value
 * is the token itself, in the color context of the scope.
 *
 * @param styleRules - The style rules of the component
 * @param options - The tokens, the treatments the rules refer to, the structure, the CSS selectors, and the treatments the states apply
 * @returns The rules of CSS, and the values on a fill that they refer to
 *
 * @public
 */
export function renderStyleRules(styleRules: StyleRules, options: StyleRulesOptions): RenderedRules {
    const rules = effectiveRules(styleRules, options);
    const parents = parentsOf(options.structure);
    const fillRules = fillRulesOf(rules, options.tokens);
    const rendered = rules.map(rule => renderRule(rule, options.tokens, options.selectors, parents, fillRules));
    const byOwner = new Map<EffectiveRule, FillAssignments>();
    for (const result of rendered) {
        for (const { owner, assignments } of result.assignments) {
            const merged = byOwner.get(owner) ?? new Map();
            for (const [state, declarations] of assignments) {
                merged.set(state, { ...merged.get(state), ...declarations });
            }
            byOwner.set(owner, merged);
        }
    }
    const css = rendered.map(result => result.rules);
    for (const [owner, assignments] of byOwner) {
        const index = rules.indexOf(owner);
        css[index] = assignFillStates(css[index], owner.params, assignments, owner.presentsAsInteractive !== false);
    }
    return {
        rules: css.flat(),
        onFills: uniqueOnFills(rendered.flatMap(({ onFills }) => onFills)),
    };
}
