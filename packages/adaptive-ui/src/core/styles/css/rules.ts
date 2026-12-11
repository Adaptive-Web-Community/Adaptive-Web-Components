import { convert, CSSNameOptions, DesignToken, isRef, Library, pathOf } from "design-token-library";
import { InteractiveSet, InteractiveState, isInteractiveSet } from "../../interactive.js";
import { adaptiveConverters, atName, formatValue, propertyResolver } from "../../token-css.js";
import { AdaptiveDesignToken } from "../../token-types.js";
import { refAt } from "../../token-ref.js";
import { isGradient, isPaint } from "../../color/paint.js";
import { contextualTokensOf, OnFillContext, TokenOnFill, valueOnFill } from "../on-fill.js";
import { contentStyleProperties, StyleProperty, StyleValue, StyleValues } from "../properties.js";
import { stylePropertyToCssProperty } from "./css.js";
import { makeSelector, SelectorAbove, SelectorParameters, selectorSelectsState } from "./selector.js";

/**
 * A rule of CSS: a selector, and the value of each of its properties, in order. It is plain data, which {@link formatRules} writes.
 *
 * @public
 */
export interface CssRule {
    readonly selector: string;
    readonly declarations: Readonly<Record<string, string>>;
}

/**
 * The custom properties of a token that a style refers to: the property of the token, and the states of an interactive token, each a
 * property `<property>-<state>`, as the interactive converter writes them.
 *
 * @public
 */
export interface TokenProperties {
    readonly property: string;
    readonly states?: readonly InteractiveState[];

    /**
     * The token depends on the color context, so a value of it is made in the context of the fill that it is on.
     */
    readonly contextual?: boolean;

    /**
     * The token can be the color context of what is on it: a color, or a set of colors, and not a gradient.
     */
    readonly isContext?: boolean;
}

/**
 * Gets the custom properties of the token at a path, or of the token at a path on the fill at another, see {@link valueOnFill}.
 *
 * @public
 */
export type TokenPropertiesResolver = (path: readonly string[], fill?: readonly string[]) => TokenProperties;

/**
 * The options of the custom properties of the tokens of a library.
 *
 * @public
 */
export interface TokenPropertiesOptions extends CSSNameOptions {
    /**
     * The token of the color context, which a value on a fill is made in the context of, like `color.context` of the reference system.
     * A value on a fill needs it and {@link TokenPropertiesOptions.contextStates}.
     */
    readonly context?: Library.Ref<unknown, never>;

    /**
     * The token of the color context in each state, which a recipe that decides across the states of a fill reads, like
     * `color.contextStates` of the reference system.
     */
    readonly contextStates?: Library.Ref<unknown, never>;
}

// The order of the rules of the states, as the FAST renderer had it.
const ruleStates: readonly InteractiveState[] = [
    InteractiveState.rest,
    InteractiveState.focus,
    InteractiveState.hover,
    InteractiveState.active,
    InteractiveState.disabled,
];

// The states of a set that have a value, in the order of the rules.
const statesOf = (set: InteractiveSet<unknown>): InteractiveState[] =>
    ruleStates.filter(state => set[state] !== undefined && set[state] !== null);

// The custom property of a token on a fill, `--<token>-on-<fill>`.
const onFillProperty = (property: (name: string) => string, token: string, fill: string): string =>
    `${property(token)}-on-${property(fill).slice(2)}`;

function contextOf(options: TokenPropertiesOptions | undefined): OnFillContext {
    if (options?.context === undefined || options.contextStates === undefined) {
        throw new Error(
            "A value on a fill is made in the context of the fill, which needs the tokens of the color context and of its states in the options"
        );
    }
    return { context: options.context, contextStates: options.contextStates };
}

/**
 * Gets the custom properties of the tokens of a library, named as the library names them when it writes CSS.
 *
 * @remarks
 * The custom property of a value on a fill is `--<token>-on-<fill>`, as {@link onFillCSS} writes it, with the states that the value has.
 *
 * @param library - The library of the tokens that the styles refer to
 * @param options - The options given to the library to write CSS, if it names a custom property its own way, and the tokens of the color
 * context and of its states, for the values on a fill
 * @returns A function that gets the custom properties of the token at a path
 *
 * @public
 */
export function libraryTokenProperties(library: Library.Library<any>, options?: TokenPropertiesOptions): TokenPropertiesResolver {
    const property = propertyResolver(library, options);
    let contextual: ReadonlySet<string> | undefined;
    const isContextual = (name: string): boolean => {
        if (options?.context === undefined || options.contextStates === undefined) {
            return false;
        }
        contextual ??= contextualTokensOf(library, contextOf(options));
        return contextual.has(name);
    };
    // The color context itself, as a fill, is the context that is already there.
    const contextTokens = new Set([options?.context, options?.contextStates].flatMap(token => (token === undefined ? [] : [pathOf(token).join(".")])));
    return (path, fill) => {
        const name = path.join(".");
        if (fill !== undefined) {
            const value = valueOnFill(library, { token: refAt(path), fill: refAt(fill) }, contextOf(options));
            return { property: onFillProperty(property, name, fill.join(".")), states: statesOf(value) };
        }
        const token = atName<{ $type: string; $value: unknown }>(library.tokens, name);
        const about = {
            ...(isContextual(name) && { contextual: true }),
            ...(!contextTokens.has(name) && isContextValue(token.$value) && { isContext: true }),
        };
        if (token.$type !== AdaptiveDesignToken.interactive || !isInteractiveSet(token.$value)) {
            return { property: property(name), ...about };
        }
        return { property: property(name), states: statesOf(token.$value), ...about };
    };
}

const isColor = (value: unknown): boolean => isPaint(value) && !isGradient(value);

// A color, or a set of colors, which a fill is to be the color context of what is on it.
function isContextValue(value: unknown): boolean {
    if (isInteractiveSet(value)) {
        const colors = Object.values(value).filter(color => color !== null);
        return colors.length > 0 && colors.every(isColor);
    }
    return isColor(value);
}

/**
 * Writes the custom properties of values on a fill, as the library writes those of its tokens, for the token CSS of each scope, the
 * root and each layer.
 *
 * @remarks
 * A value on a fill isn't a token of the library: it is made for the combinations that the treatments have, so the CSS of the tokens
 * has a custom property only for those that are given. Each is `--<token>-on-<fill>` at rest and `--<token>-on-<fill>-<state>` in the
 * other states that it has, written as the library writes a value of the type of the token. A value that is given more than once is
 * written once.
 *
 * @param library - The library of the tokens, for the scope
 * @param values - The values on a fill, like the ones that the style rules of the components refer to, see {@link RenderedRules}
 * @param options - The tokens of the color context and of its states, and the name of a custom property if the library is given its own way
 * @returns The declarations
 *
 * @public
 */
export function onFillCSS(
    library: Library.Library<any>,
    values: Iterable<TokenOnFill>,
    options: TokenPropertiesOptions & OnFillContext
): string {
    const property = propertyResolver(library, options);
    const converters = adaptiveConverters(library, options);
    const written = new Set<string>();
    let css = "";
    for (const value of values) {
        const tokenName = pathOf(value.token).join(".");
        const base = onFillProperty(property, tokenName, pathOf(value.fill).join("."));
        if (written.has(base)) {
            continue;
        }
        written.add(base);
        const set = valueOnFill(library, value, options);
        const format = formatterOf(atName<Library.Token<DesignToken.Shape, any>>(library.tokens, tokenName), converters);
        for (const state of statesOf(set)) {
            css += `${state === InteractiveState.rest ? base : `${base}-${state}`}:${format(set[state])};`;
        }
    }
    return css;
}

// Writes a value of a token in a state as the library writes a value of the type of the token: the converter of its custom type, or of
// the standard type. A member of an interactive token is written as the converter of interactive tokens writes it.
function formatterOf(token: Library.Token<DesignToken.Shape, any>, converters: ReturnType<typeof adaptiveConverters>): (value: unknown) => string {
    if (token.$type === AdaptiveDesignToken.interactive) {
        return value => converters.interactive({ rest: value })[""];
    }
    const converter: unknown = Reflect.get(converters, token.$type);
    if (typeof converter === "function") {
        return value => String(converter(value, token));
    }
    return value => convert(token.$type as keyof DesignToken.ReadonlyValueByType, value as never);
}

function isStyleProperty(key: string): key is StyleProperty {
    return key in StyleProperty;
}

// The custom property of a state of a token, `--x` for the rest and `--x-<state>` for the others, or none if the token doesn't have the state.
function stateProperty({ property, states }: TokenProperties, state: InteractiveState): string | undefined {
    if (states === undefined) {
        return property;
    }
    if (!states.includes(state)) {
        return undefined;
    }
    return state === InteractiveState.rest ? property : `${property}-${state}`;
}

// The custom properties of a token, on the fill if the token is made in the context of a fill and there is one, which is then a pair.
function propertiesOf(token: Library.Ref<unknown, never>, fill: Library.Ref<unknown, never> | undefined, render: Render): TokenProperties {
    const properties = render.tokens(pathOf(token));
    if (fill === undefined || properties.contextual !== true) {
        return properties;
    }
    render.onFills.push({ token, fill });
    return render.tokens(pathOf(token), pathOf(fill));
}

// The CSS of a value in a state, where a ref to an interactive token is the value of the token in that state.
function formatRuleValue(value: StyleValue, state: InteractiveState, fill: Library.Ref<unknown, never> | undefined, render: Render): string | undefined {
    if (!isRef(value)) {
        return formatValue(value);
    }
    const property = stateProperty(propertiesOf(value, fill, render), state);
    return property === undefined ? undefined : `var(${property})`;
}

// The CSS of a value for each state that it has.
function valuesByState(value: StyleValues, fill: Library.Ref<unknown, never> | undefined, render: Render): Map<InteractiveState, string> {
    const values = new Map<InteractiveState, string>();
    if (isRef(value)) {
        const properties = propertiesOf(value, fill, render);
        for (const state of properties.states ?? [InteractiveState.rest]) {
            values.set(state, `var(${stateProperty(properties, state)})`);
        }
    } else if (isInteractiveSet<StyleValue>(value)) {
        for (const state of ruleStates) {
            const member = value[state];
            const css = member === undefined || member === null ? undefined : formatRuleValue(member, state, fill, render);
            if (css !== undefined) {
                values.set(state, css);
            }
        }
    } else {
        values.set(InteractiveState.rest, formatValue(value));
    }
    return values;
}

// A state other than the rest has a rule only where the element has that state.
function hasState(params: SelectorParameters, state: InteractiveState): boolean {
    switch (state) {
        case InteractiveState.rest:
            return true;
        case InteractiveState.disabled:
            return params.disabled !== undefined;
        default:
            return params.interactive !== undefined;
    }
}

// Hover, active, and focus are how a part presents as interactive. A part that doesn't has its rest, and its disabled when it can be.
const presentedStates: readonly InteractiveState[] = [InteractiveState.hover, InteractiveState.active, InteractiveState.focus];

/**
 * Whether the target has `state`. A part that does not present as interactive has its rest, and its disabled when the selector map has one.
 *
 * @internal
 */
export function targetHasState(params: SelectorParameters, state: InteractiveState, interactive: boolean): boolean {
    if (!hasState(params, state)) {
        return false;
    }
    return interactive || state === InteractiveState.rest || state === InteractiveState.disabled;
}

function targetLabel(params: SelectorParameters): string {
    return params.part ?? params.context ?? ":host";
}

// The states of a value that this target writes. A property set to a token has every state it has when the part presents as interactive,
// and otherwise its rest and its disabled. Hover, active, or focus named on a part that does not present as interactive are left out.
function statesOfValue(
    value: StyleValues,
    fill: Library.Ref<unknown, never> | undefined,
    render: Render,
    interactive: boolean,
    named: Set<InteractiveState>
): Map<InteractiveState, string> {
    const values = valuesByState(value, fill, render);
    if (interactive) {
        return values;
    }
    if (isInteractiveSet(value)) {
        for (const state of presentedStates) {
            if (values.has(state)) {
                named.add(state);
            }
        }
    }
    for (const state of presentedStates) {
        values.delete(state);
    }
    return values;
}

interface Render {
    readonly tokens: TokenPropertiesResolver;
    readonly onFills: TokenOnFill[];
}

/**
 * The rules of CSS of some styles, and the values on a fill that they refer to, for the CSS of the tokens, see {@link onFillCSS}.
 *
 * @public
 */
export interface RenderedRules {
    /**
     * The rules, in the order of the styles.
     */
    readonly rules: CssRule[];

    /**
     * Each token on a fill that a rule refers to, once.
     */
    readonly onFills: TokenOnFill[];
}

/**
 * The fills that the values of an element are in the context of: the fill of its content, like its own background fill, and the fill of
 * its box, which is under the element.
 *
 * @internal
 */
export interface ElementFills {
    readonly content?: Library.Ref<unknown, never>;
    readonly box?: Library.Ref<unknown, never>;
}

/**
 * Gets the background fill of some properties, if it is a token that can be the color context of what is on it.
 *
 * @internal
 */
export function contextFillOf(properties: ReadonlyMap<string, StyleValues>, tokens: TokenPropertiesResolver): Library.Ref<unknown, never> | undefined {
    const fill = properties.get(StyleProperty.backgroundFill);
    return isRef(fill) && tokens(pathOf(fill)).isContext === true ? fill : undefined;
}

/**
 * How the states of a target are chosen. Omitted, the target presents as interactive, as {@link renderRules} does. The part's flag is passed
 * by the style rules.
 *
 * @internal
 */
export interface ElementRuleOptions {
    /**
     * The part presents as interactive. When it does not, a property set to a token has its rest and its disabled, and hover, active, or
     * focus named in a set are not written.
     */
    readonly interactive?: boolean;
}

/**
 * Renders the properties of an element on the fills given, see {@link renderRules}.
 *
 * @internal
 */
export function renderElementRules(
    properties: Iterable<readonly [string, StyleValues]>,
    params: SelectorParameters,
    tokens: TokenPropertiesResolver,
    fills: ElementFills,
    options?: ElementRuleOptions
): RenderedRules {
    const render: Render = { tokens, onFills: [] };
    const interactive = options?.interactive !== false;
    const named = new Set<InteractiveState>();
    const rules = new Map<InteractiveState, Record<string, string>>();
    for (const [key, value] of properties) {
        const cssProperty = isStyleProperty(key) ? stylePropertyToCssProperty(key) : key;
        const fill = contentStyleProperties.has(key) ? fills.content : fills.box;
        for (const [state, css] of statesOfValue(value, fill, render, interactive, named)) {
            if (!targetHasState(params, state, interactive)) {
                continue;
            }
            const declarations = rules.get(state) ?? {};
            declarations[cssProperty] = css;
            if (state === InteractiveState.rest && key === StyleProperty.foregroundFill) {
                declarations.fill = "currentcolor";
            }
            rules.set(state, declarations);
        }
    }
    if (named.size > 0) {
        console.warn(`"${targetLabel(params)}" is not interactive, so ${listed(named)} are not written.`);
    }
    const { rules: cssRules, dropped } = rulesBySelector(rules, params);
    if (dropped.size > 0) {
        console.warn(`"${targetLabel(params)}" has no selector for ${listed(dropped)}, so those states are not written.`);
    }
    return { rules: cssRules, onFills: uniqueOnFills(render.onFills) };
}

function listed(states: Iterable<InteractiveState>): string {
    return ruleStates.filter(state => new Set(states).has(state)).join(", ");
}

// One rule for each selector. A state whose selector does not select it, such as the hover of a pseudo-element, is left out: the later
// state does not replace an earlier one that shares its selector.
function rulesBySelector(
    rules: ReadonlyMap<InteractiveState, Record<string, string>>,
    params: SelectorParameters
): { rules: CssRule[]; dropped: Set<InteractiveState> } {
    const bySelector = new Map<string, Record<string, string>>();
    const dropped = new Set<InteractiveState>();
    for (const state of ruleStates) {
        const declarations = rules.get(state);
        if (declarations === undefined) {
            continue;
        }
        const selector = makeSelector(params, state);
        if (!selectorSelectsState(params, state, selector) || bySelector.has(selector)) {
            dropped.add(state);
            continue;
        }
        bySelector.set(selector, declarations);
    }
    return { rules: Array.from(bySelector, ([selector, declarations]) => ({ selector, declarations })), dropped };
}

/**
 * The custom properties a fill's owner sets, one record of declarations for each state of the fill. The rest is the custom property a child
 * refers to, so it is not set again.
 *
 * @internal
 */
export type FillAssignments = Map<InteractiveState, Record<string, string>>;

/**
 * Renders the values of an element that are on the fill of a part above it, or of the context.
 *
 * @remarks
 * The element refers to the on-fill custom property, `--<token>-on-<fill>`, and does not repeat the fill's states in its selector. A set
 * keeps the states it names, on the element. {@link assignFillStates} writes each other state of the fill onto the part that owns it, as an
 * assignment of that custom property.
 *
 * @internal
 */
export function renderAboveRules(
    properties: ReadonlyMap<string, StyleValues>,
    params: SelectorParameters,
    tokens: TokenPropertiesResolver,
    above: Omit<SelectorAbove, "state">,
    fill: Library.Ref<unknown, never>,
    options?: ElementRuleOptions
): RenderedRules & { readonly assignments: FillAssignments } {
    const interactive = options?.interactive !== false;
    const onFills: TokenOnFill[] = [];
    const named = new Set<InteractiveState>();
    const assignments: FillAssignments = new Map();
    const rules = new Map<InteractiveState, Record<string, string>>();
    for (const [key, value] of properties) {
        const cssProperty = isStyleProperty(key) ? stylePropertyToCssProperty(key) : key;
        for (const [state, member] of membersOnFill(value, interactive, named)) {
            if (tokens(pathOf(member)).contextual !== true || !targetHasState(params, state, interactive)) {
                continue;
            }
            const pair = tokens(pathOf(member), pathOf(fill));
            const base = stateProperty(pair, InteractiveState.rest);
            if (base === undefined) {
                continue;
            }
            onFills.push({ token: member, fill });
            const declarations = rules.get(state) ?? {};
            declarations[cssProperty] = `var(${base})`;
            if (key === StyleProperty.foregroundFill && state === InteractiveState.rest) {
                declarations.fill = "currentcolor";
            }
            rules.set(state, declarations);
            for (const fillState of pair.states ?? []) {
                if (fillState === InteractiveState.rest) {
                    continue;
                }
                const property = stateProperty(pair, fillState);
                if (property === undefined) {
                    continue;
                }
                const assigned = assignments.get(fillState) ?? {};
                assigned[base] = `var(${property})`;
                assignments.set(fillState, assigned);
            }
        }
    }
    if (named.size > 0) {
        console.warn(`"${targetLabel(params)}" is not interactive, so ${listed(named)} are not written.`);
    }
    const { rules: cssRules, dropped } = rulesBySelector(rules, { ...params, above: { ...above, state: InteractiveState.rest } });
    if (dropped.size > 0) {
        console.warn(`"${targetLabel(params)}" has no selector for ${listed(dropped)}, so those states are not written.`);
    }
    return { rules: cssRules, onFills: uniqueOnFills(onFills), assignments };
}

// A property set to a token is the rest of that token. A set names its states, and hover, active, or focus named on a part that does not
// present as interactive are left out.
function membersOnFill(
    value: StyleValues,
    interactive: boolean,
    named: Set<InteractiveState>
): [InteractiveState, Library.Ref<unknown, never>][] {
    if (isRef(value)) {
        return [[InteractiveState.rest, value]];
    }
    if (!isInteractiveSet<StyleValue>(value)) {
        return [];
    }
    const members: [InteractiveState, Library.Ref<unknown, never>][] = [];
    for (const state of ruleStates) {
        const member = value[state];
        if (!isRef(member)) {
            continue;
        }
        if (!interactive && presentedStates.includes(state)) {
            named.add(state);
            continue;
        }
        members.push([state, member]);
    }
    return members;
}

/**
 * Writes the states of a fill onto the rules of the part that owns it: in each state, the on-fill custom property a child refers to is set
 * to the value of that state.
 *
 * @internal
 */
export function assignFillStates(
    rules: readonly CssRule[],
    params: SelectorParameters,
    assignments: ReadonlyMap<InteractiveState, Readonly<Record<string, string>>>,
    interactive: boolean
): CssRule[] {
    const bySelector = new Map<string, Record<string, string>>(rules.map(rule => [rule.selector, { ...rule.declarations }]));
    for (const state of ruleStates) {
        const declarations = assignments.get(state);
        if (declarations === undefined || !targetHasState(params, state, interactive)) {
            continue;
        }
        const selector = makeSelector(params, state);
        if (!selectorSelectsState(params, state, selector)) {
            continue;
        }
        bySelector.set(selector, { ...bySelector.get(selector), ...declarations });
    }
    const seen = new Set<string>();
    const result: CssRule[] = [];
    for (const rule of rules) {
        if (seen.has(rule.selector)) {
            continue;
        }
        seen.add(rule.selector);
        result.push({ selector: rule.selector, declarations: bySelector.get(rule.selector)! });
    }
    for (const state of ruleStates) {
        const selector = makeSelector(params, state);
        if (seen.has(selector) || !bySelector.has(selector)) {
            continue;
        }
        seen.add(selector);
        result.push({ selector, declarations: bySelector.get(selector)! });
    }
    return result;
}

/**
 * Gets each token on a fill once.
 *
 * @internal
 */
export function uniqueOnFills(onFills: Iterable<TokenOnFill>): TokenOnFill[] {
    const unique = new Map<string, TokenOnFill>();
    for (const onFill of onFills) {
        const key = `${pathOf(onFill.token).join(".")} on ${pathOf(onFill.fill).join(".")}`;
        if (!unique.has(key)) {
            unique.set(key, onFill);
        }
    }
    return Array.from(unique.values());
}

/**
 * Renders the properties of a style as rules of CSS, a rule for each state that a value has and that the target has.
 *
 * @remarks
 * A property of Adaptive UI, like `backgroundFill`, is written as its CSS property, and any other key as it is. The properties are the
 * effective ones, with the shorthands expanded. The declarations of a state are one rule, and the rules are in the order rest, focus, hover,
 * active, disabled, whatever order the properties give their states: the rules of two states can match at once with the same specificity
 * (a pressed element is also hovered), and the later one wins. A state is written only when its selector selects that state, so the hover
 * of a pseudo-element is not written over the rest. A foreground fill also sets `fill` to `currentcolor` at rest, for icons.
 *
 * The background fill of the element is the color context of its content: a foreground that depends on the color context is made on it, as
 * `--<token>-on-<fill>`, when the background fill is a token that can be the context. What is on the box of the element, like its borders,
 * is on the context of its parent, which only {@link renderStyleRules} knows, so it is the token itself here.
 *
 * @param properties - The style properties and their values
 * @param params - The target of the style and the interactivity of the element, which make the selectors
 * @param tokens - Gets the custom properties of a token that a value refers to, see {@link libraryTokenProperties}
 * @returns The rules, and the values on a fill that they refer to
 *
 * @public
 */
export function renderRules(
    properties: Iterable<readonly [string, StyleValues]>,
    params: SelectorParameters,
    tokens: TokenPropertiesResolver
): RenderedRules {
    const own = new Map(properties);
    return renderElementRules(own, params, tokens, { content: contextFillOf(own, tokens) });
}

/**
 * Writes rules as CSS, a rule a line.
 *
 * @param rules - The rules
 * @returns The CSS
 *
 * @public
 */
export function formatRules(rules: Iterable<CssRule>): string {
    return Array.from(rules, ({ selector, declarations }) => {
        const body = Object.entries(declarations)
            .map(([property, value]) => `${property}: ${value};`)
            .join(" ");
        return `${selector} { ${body} }`;
    }).join("\n");
}
