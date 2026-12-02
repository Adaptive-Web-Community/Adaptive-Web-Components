import type { CssConditionSelectors, CssCursor, CssPartSelectors, FocusDefinition, InteractivityDefinition } from "./css/selectors.js";
import type { SerializableOnFill } from "./on-fill.js";

/**
 * The selector for a true/false condition.
 *
 * @public
 */
export type BooleanCondition = string;

/**
 * The state and selector for a multiple value condition.
 *
 * @public
 */
export type StringCondition = Record<string, string>;

/**
 * A condition associated with a component.
 *
 * @public
 */
export type Condition = BooleanCondition | StringCondition;

/**
 * Condition id to CSS selector map on the deprecated {@link ComponentAnatomy}. Prefer {@link CssConditionSelectors}.
 *
 * @deprecated Use {@link CssConditionSelectors}.
 * @public
 */
export type ComponentConditions = CssConditionSelectors;

/**
 * Part id to CSS selector map on the deprecated {@link ComponentAnatomy}. Prefer {@link CssPartSelectors}.
 *
 * @deprecated Use {@link CssPartSelectors}.
 * @public
 */
export type ComponentParts = CssPartSelectors;

/**
 * Combined structure and platform selectors for modular styling.
 *
 * @remarks
 * Prefer {@link Structure} and style rules that name part and condition ids. Pass {@link CssSelectors} to `renderStyleRules`.
 * A JSON anatomy is read into that shape by {@link jsonToStyleSheet}. Nothing builds this type.
 *
 * @deprecated Author {@link Structure} and style rules. Pass {@link CssSelectors} only when rendering CSS.
 * @public
 */
export interface ComponentAnatomy<TConditions extends ComponentConditions, TParts extends ComponentParts> {
    /**
     * The name of the component.
     */
    name?: string;

    /**
     * The context element selector. Implementation defaults to `:host` if not provided.
     */
    context?: string;

    /**
     * List of conditions a component supports, like being selected or changing orientation.
     */
    conditions: TConditions;

    /**
     * List of parts exposed by the component.
     */
    parts: TParts;

    /**
     * Description of the conditions for when the component is interactive or not.
     */
    interactivity?: InteractivityDefinition;

    /**
     * Description of the focus structure of the component.
     */
    focus?: FocusDefinition<TParts>;

    /**
     * Description of cursor behavior for interactive elements.
     * If not provided, defaults to using focus.focusTarget.part with cursor: pointer.
     * Set to false to explicitly disable automatic cursor generation.
     */
    cursor?: CssCursor<TParts> | false;
}

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export type SerializableBooleanCondition = string;

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export type SerializableStringCondition = Record<string, string>;

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export type SerializableCondition = SerializableBooleanCondition | SerializableStringCondition;

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export interface SerializableStyleRule {
    stateOnContext?: boolean;
    contextCondition?: Record<string, string | boolean>;
    part?: string,
    treatments?: string[],
    /**
     * @deprecated Use `treatments`.
     */
    styles?: string[],
    /**
     * The value of each property: a name of a token, a value of CSS, or a value on a fill.
     */
    properties?: Record<string, string | SerializableOnFill>,
}

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export interface SerializableAnatomy {
    name: string,
    context: string,
    conditions: Record<string, SerializableCondition>,
    parts: Record<string, string>,
    interactivity?: InteractivityDefinition,
    focus?: FocusDefinition<any>,
    cursor?: CssCursor | false,
    styleRules: SerializableStyleRule[]
}

/**
 * @deprecated An anatomy written as JSON. Author {@link Structure} and style rules.
 * @beta
 */
export interface SerializableAnatomyWithImports extends SerializableAnatomy {
    imports?: string[]
}
