import { InteractiveSet, InteractiveState } from "../../interactive.js";
import type { InteractivityDefinition } from "./selectors.js";

/**
 * What a CSS selector is made from: the resolved target, and the interactivity selectors.
 *
 * @public
 */
export interface SelectorParameters extends InteractivityDefinition {
    /**
     * The context selector. `:host` when omitted.
     */
    readonly context?: string;

    /**
     * Selectors matched on the context, already resolved.
     */
    readonly contextCondition?: string;

    /**
     * Match the state on the context while the declarations apply to the part.
     */
    readonly stateOnContext?: boolean;

    /**
     * The part selector, `*` for every descendant, or a pseudo-element selector.
     */
    readonly part?: string;

    /**
     * Selectors matched on the part, already resolved.
     */
    readonly partCondition?: string;

    /**
     * A part above the part, or the context, which is matched in a state of its own as well. It is how a value on the fill of a part above
     * is in the state of that part, like the button of a tree item on the hovered control.
     */
    readonly above?: SelectorAbove;

    /**
     * The interactive selector was not combined into this target.
     */
    readonly ignoreInteractivity?: boolean;
}

/**
 * A part above the target, or the context, and the state it is matched in, see {@link SelectorParameters.above}.
 *
 * @public
 */
export interface SelectorAbove {
    /**
     * The part selector, already resolved with its conditions. The context when omitted.
     */
    readonly part?: string;

    /**
     * The state it is matched in.
     */
    readonly state: InteractiveState;

    /**
     * Match the state on the context, as the rule of the part does.
     */
    readonly stateOnContext?: boolean;
}

const HOST_CONTEXT = ":host";

const defaultContext = HOST_CONTEXT;

/**
 * Default css selectors for an interactive element's states, for the states that have one. The rest and the disabled state don't.
 */
const DefaultInteractiveSelectors: InteractiveSet<string> = {
    hover: ":hover",
    active: ":active",
    focus: ":focus-visible",
};

/**
 * The selector of one state, the default when the parameters don't name one. The rest has none, and the disabled state has one only when
 * the parameters do.
 *
 * @internal
 */
export function stateSelectorOf(params: SelectorParameters, state: InteractiveState): string {
    if (state === InteractiveState.rest || state === InteractiveState.disabled) {
        return state === InteractiveState.disabled ? params.disabled ?? "" : "";
    }
    return params[state] || DefaultInteractiveSelectors[state] || "";
}

/**
 * Whether a selector matches `state`, which it does when the selector of that state is part of it. The rest matches any selector.
 *
 * @internal
 */
export function selectorSelectsState(params: SelectorParameters, state: InteractiveState, selector: string): boolean {
    if (state === InteractiveState.rest) {
        return true;
    }
    const stateSelector = stateSelectorOf(params, state);
    return stateSelector !== "" && selector.includes(stateSelector);
}

/**
 * Creates a single css selector for the provided `params` and `state`.
 *
 * @param params - Parameters for the selector.
 * @param state - The interactive state.
 * @returns A css selector string.
 *
 * @public
 */
export function makeSelector(params: SelectorParameters, state: InteractiveState): string {
    const selectors: string[] = [];

    // The disabled selector is a condition of the context (`[disabled]`), not a suffix of the part the way `:hover` is.
    const matchedState = (of: InteractiveState): string => (of === InteractiveState.disabled ? "" : stateSelectorOf(params, of));
    const stateSelector = matchedState(state);
    const context = params.context && params.context !== defaultContext ? params.context : defaultContext;
    const { above } = params;
    const aboveOnContext = above !== undefined && (above.part === undefined || above.stateOnContext === true);

    // The states matched, the state of the target and the state of what is above it, and those of them matched on the context element:
    // the state of the target, if this is not targeting a part, or if configured.
    const states = [state, ...(above !== undefined && above.state !== state ? [above.state] : [])];
    const onContext = [
        ...(!params.part || params.stateOnContext === true ? [state] : []),
        ...(aboveOnContext && !(above.state === state && (!params.part || params.stateOnContext === true)) ? [above.state] : []),
    ];

    // Start with any base context element condition like `[appearance='accent']`.
    let contextCondition = params.contextCondition || "";
    if (states.some(of => of !== InteractiveState.rest && of !== InteractiveState.disabled)) {
        // Add any interactive condition like `:not([disabled])`.
        contextCondition += params.interactive || "";
    }
    if (states.includes(InteractiveState.disabled)) {
        // Add the non-interactive condition like `[disabled]`.
        contextCondition += params.disabled || "";
    }
    if (params.contextCondition || params.interactive !== undefined) {
        contextCondition += onContext.map(matchedState).join("");
    }

    if (contextCondition !== "") {
        const contextSelector = context === HOST_CONTEXT ? `${HOST_CONTEXT}(${contextCondition})` : `${context}${contextCondition}`;
        selectors.push(contextSelector);
    }

    // There wasn't a context condition, and there isn't a part, so basic context element selector.
    if (selectors.length === 0 && (context !== HOST_CONTEXT || !params.part)) {
        selectors.push(context);
    }

    // Add the part above, in its state unless the state is on the context.
    if (above?.part !== undefined) {
        selectors.push(` ${above.part}${aboveOnContext ? "" : matchedState(above.state)}`);
    }

    // Add the part selector
    if (params.part) {
        if (params.part === "*") {
            selectors.push(" *");
        } else if (params.part.startsWith("::")) {
            selectors.push(params.part);
        } else {
            selectors.push(` ${params.part}${params.partCondition || ""}${params.stateOnContext !== true ? stateSelector : ""}`);
        }
    }

    return selectors.join("");
}
