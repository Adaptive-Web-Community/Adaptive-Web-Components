/* eslint-disable */
// This file is generated from src/components/list/list.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

/**
 * Slot names of **List**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const ListSlots = {
    /** List items. */
    default: "",
} as const;

/**
 * Layout direction only; a list has no `aria-orientation`.
 *
 * @public
 */
export const ListOrientation = {
    /** Items in a row. */
    horizontal: "horizontal",

    /** Items in a column. */
    vertical: "vertical",
} as const;

/** @public */
export type ListOrientation = (typeof ListOrientation)[keyof typeof ListOrientation];

/**
 * A **List** is a static group of items (`role="list"`). Keyboard focus reaches items through their own controls, not arrow-key roving.
 *
 * @public
 */
export interface ListContract {
    /**
     * Layout direction only; a list has no `aria-orientation`.
     */
    orientation: ListOrientation;
}

/**
 * Defaults of **List**. A binding applies one when the author omits the property (`applyContractDefaults(ListDefaults, props)`).
 *
 * @public
 */
export const ListDefaults = {} as const satisfies Partial<ListContract>;
