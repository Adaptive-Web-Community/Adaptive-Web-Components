/* eslint-disable */
// This file is generated from src/components/tablist/tablist.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

/**
 * Slot names of **Tablist**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const TablistSlots = {
    /** The tabs. */
    default: "",
} as const;

/**
 * The direction of the tabs and the arrow keys that move between them.
 *
 * @public
 */
export const TablistOrientation = {
    /** Tabs in a row. */
    horizontal: "horizontal",

    /** Tabs in a column. */
    vertical: "vertical",
} as const;

/** @public */
export type TablistOrientation = (typeof TablistOrientation)[keyof typeof TablistOrientation];

/**
 * A **Tablist** groups tabs (`role="tablist"`). One tab is selected; its panel lives in a separate element referenced by `panels`.
 *
 * @public
 */
export interface TablistContract {
    /**
     * The direction of the tabs and the arrow keys that move between them.
     */
    orientation: TablistOrientation;
}

/**
 * Defaults of **Tablist**. A binding applies one when the author omits the property (`applyContractDefaults(TablistDefaults, props)`).
 *
 * @public
 */
export const TablistDefaults = {} as const satisfies Partial<TablistContract>;
