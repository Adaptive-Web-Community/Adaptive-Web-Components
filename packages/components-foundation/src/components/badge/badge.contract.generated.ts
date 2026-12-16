/* eslint-disable */
// This file is generated from src/components/badge/badge.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

/**
 * Part names of **Badge**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const BadgeParts = {
    /** The default slot label between optional `start` and `end` slots. */
    content: "content",
} as const;

/**
 * Slot names of **Badge**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const BadgeSlots = {
    /** The badge text or icon. */
    default: "",

    /** Optional content before the label. */
    start: "start",

    /** Optional content after the label. */
    end: "end",
} as const;

/**
 * A **Badge** is a short label, such as a count or status, with optional `start` and `end` content.
 *
 * @public
 */
export interface BadgeContract {
}

/**
 * Defaults of **Badge**. A binding applies one when the author omits the property (`applyContractDefaults(BadgeDefaults, props)`).
 *
 * @public
 */
export const BadgeDefaults = {} as const satisfies Partial<BadgeContract>;
