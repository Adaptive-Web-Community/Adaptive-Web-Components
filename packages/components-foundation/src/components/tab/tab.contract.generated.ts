/* eslint-disable */
// This file is generated from src/components/tab/tab.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

/**
 * Part names of **Tab**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const TabParts = {
    /** The default slot label between optional `start` and `end` slots. */
    content: "content",
} as const;

/**
 * Slot names of **Tab**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const TabSlots = {
    /** The tab label. */
    default: "",

    /** Optional content before the label. */
    start: "start",

    /** Optional content after the label. */
    end: "end",
} as const;

/**
 * A **Tab** is one label in a tablist (`role="tab"`). When selected, its paired tab panel is shown.
 *
 * @public
 */
export interface TabContract {
    /**
     * Whether it is selected and its panel is shown.
     */
    selected: boolean;

    /**
     * Whether it is disabled: it stays focusable, as ARIA practices ask of tabs, and can't be selected.
     */
    disabled: boolean;
}

/**
 * Defaults of **Tab**. A binding applies one when the author omits the property (`applyContractDefaults(TabDefaults, props)`).
 *
 * @public
 */
export const TabDefaults = {} as const satisfies Partial<TabContract>;
