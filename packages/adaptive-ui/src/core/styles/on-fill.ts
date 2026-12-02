import { Library, ownTokensOf, pathOf } from "design-token-library";
import { InteractiveSet, InteractiveState, isInteractiveSet } from "../interactive.js";
import { atName } from "../token-css.js";
import { refAt } from "../token-ref.js";
import { isGradient, isPaint } from "../color/paint.js";

/**
 * A token on a fill, made in the context of the fill: a pair of refs, which the CSS of the tokens has a custom property of,
 * `--<token>-on-<fill>`.
 *
 * @remarks
 * A token that is relative to the color context, like a stroke or the end of a palette, is made again with each state of the fill as the
 * context, so it keeps its contrast with the fill as the fill changes with the state. The pairs aren't tokens of the library: rendering
 * the style rules finds the fill that each value is on, and returns the pairs that the rules refer to.
 *
 * Why a pair isn't a token: `docs/decisions/0013-a-value-on-a-fill-is-made-in-the-context-of-the-fill.md`.
 *
 * @public
 */
export interface TokenOnFill {
    /**
     * The token, a ref to a token that depends on the color context.
     */
    readonly token: Library.Ref<unknown, never>;

    /**
     * The fill, a ref to a color or an interactive token of colors.
     */
    readonly fill: Library.Ref<unknown, never>;
}

/**
 * A token on a fill written as data, like the list that the CLI writes: the names of its token and its fill, the paths of their refs.
 *
 * @example
 * ```json
 * { "token": "color.critical.stroke.readable", "fill": "color.accent.fill.subtle" }
 * ```
 *
 * @public
 */
export interface SerializableTokenOnFill {
    /**
     * The name of the token, like `color.critical.stroke.readable`.
     */
    readonly token: string;

    /**
     * The name of the fill, like `color.accent.fill.subtle`.
     */
    readonly fill: string;
}

/**
 * Writes a token on a fill as data, with the names of its token and its fill.
 *
 * @public
 */
export function serializeTokenOnFill(value: TokenOnFill): SerializableTokenOnFill {
    return { token: pathOf(value.token).join("."), fill: pathOf(value.fill).join(".") };
}

/**
 * Reads a token on a fill written as data, with refs to the tokens it names.
 *
 * @remarks
 * The names aren't checked: a name that isn't a token of the library is an error when the value is made.
 *
 * @public
 */
export function deserializeTokenOnFill(value: SerializableTokenOnFill): TokenOnFill {
    return { token: refAt(value.token.split(".")), fill: refAt(value.fill.split(".")) };
}

// A library extended for each library and context, whose context is set to the color of each fill before a value on it is read. One
// library made for each color would cost the whole library each time (an extension extends every token, eagerly), and could never be
// released: its tokens stay subscribed to the ones they extend.
const probes = new WeakMap<Library.Library<any>, Map<string, Library.Library<any>>>();

function inContext(library: Library.Library<any>, context: Library.Ref<unknown, never>, color: unknown): Library.Library<any> {
    const contextName = pathOf(context).join(".");
    const byContext = probes.get(library) ?? new Map<string, Library.Library<any>>();
    probes.set(library, byContext);
    let probe = byContext.get(contextName);
    if (probe === undefined) {
        probe = library.extend({});
        byContext.set(contextName, probe);
    }
    atName<{ set(value: unknown): void }>(probe.tokens, contextName).set(color);
    return probe;
}

// The names of the tokens that depend on a token of a library, the tokens that an extension that sets it changes, made once.
const dependents = new WeakMap<Library.Library<any>, Map<string, ReadonlySet<string>>>();

function dependentsOf(library: Library.Library<any>, token: Library.Ref<unknown, never>): ReadonlySet<string> {
    const path = pathOf(token);
    const name = path.join(".");
    const byToken = dependents.get(library) ?? new Map<string, ReadonlySet<string>>();
    dependents.set(library, byToken);
    let names = byToken.get(name);
    if (names === undefined) {
        const current: unknown = atName<{ $value: unknown }>(library.tokens, name).$value;
        const config = path.reduceRight<object>((child, key) => ({ [key]: child }), { $value: current });
        names = new Set(ownTokensOf(library.extend(config)).map(own => own.name));
        byToken.set(name, names);
    }
    return names;
}

/**
 * Gets the names of the tokens that depend on the color context or on its states, which a value of is made in the context of a fill.
 *
 * @internal
 */
export function contextualTokensOf(library: Library.Library<any>, context: OnFillContext): ReadonlySet<string> {
    const names = new Set([...dependentsOf(library, context.context), ...dependentsOf(library, context.contextStates)]);
    names.delete(pathOf(context.context).join("."));
    names.delete(pathOf(context.contextStates).join("."));
    return names;
}

/**
 * The tokens of the color context that a value on a fill is made in.
 *
 * @public
 */
export interface OnFillContext {
    /**
     * The token of the color context, a ref, like `color.context` of the reference system.
     */
    readonly context: Library.Ref<unknown, never>;

    /**
     * The token of the color context in each state, a ref, like `color.contextStates` of the reference system. A token that depends on it
     * is made once with the states of the fill, and its recipe decides how its states follow them.
     */
    readonly contextStates: Library.Ref<unknown, never>;
}

/**
 * Gets the value on a fill in each state of the fill.
 *
 * @remarks
 * The library is extended with the fill as the context, so the token is made by its own recipe, as it is in a layer:
 *
 * - A token that depends on the context in each state is made once with the states of the fill, and has the states that its recipe gives.
 *
 * - Any other token is made in the context of the fill in each state, and has its rest there, or its disabled in the disabled state.
 *
 * A state that the fill doesn't have, the value doesn't have either, and a state that the fill clears (`null`) the value clears too.
 *
 * @param library - The library of the tokens
 * @param value - The token and the fill
 * @param context - The tokens of the color context, like `color.context` and `color.contextStates` of the reference system
 * @returns The value in each state of the fill
 * @throws An error for a state of the fill that is a gradient, which the color context can't be
 *
 * @public
 */
export function valueOnFill(library: Library.Library<any>, value: TokenOnFill, context: OnFillContext): InteractiveSet<unknown> {
    const tokenName = pathOf(value.token).join(".");
    const fillName = pathOf(value.fill).join(".");
    const fill: unknown = atName<{ $value: unknown }>(library.tokens, fillName).$value;
    const fills: InteractiveSet<unknown> = isInteractiveSet(fill) ? fill : { rest: fill };
    const whole = dependentsOf(library, context.contextStates).has(tokenName);

    const result: InteractiveSet<unknown> = {};
    for (const state of Object.values(InteractiveState)) {
        const background = fills[state];
        if (background === null) {
            result[state] = null;
        }
        if (isPaint(background) && isGradient(background)) {
            throw new Error(`The ${state} of ${fillName} is a gradient, which can't be the context of ${tokenName}`);
        }
        if (whole || background === undefined || background === null) {
            continue;
        }
        const made: unknown = atName<{ $value: unknown }>(inContext(library, context.context, background).tokens, tokenName).$value;
        const inState = isInteractiveSet(made) ? (state === InteractiveState.disabled ? made.disabled : made.rest) : made;
        if (inState !== undefined) {
            result[state] = inState;
        }
    }

    if (whole) {
        const made: unknown = atName<{ $value: unknown }>(inContext(library, context.contextStates, fills).tokens, tokenName).$value;
        return { ...(isInteractiveSet(made) ? made : { rest: made }), ...result };
    }
    return result;
}
