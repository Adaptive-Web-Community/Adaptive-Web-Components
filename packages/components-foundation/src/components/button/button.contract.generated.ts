/* eslint-disable */
// This file is generated from src/components/button/button.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

import { ContentLabelledDefaults, type ContentLabelledContract } from "../../base/content-labelled/content-labelled.contract.generated.js";

/**
 * Part names of **Button**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const ButtonParts = {
    /** The default slot label and any inline content between optional `start` and `end` slots. */
    content: "content",
} as const;

/**
 * Slot names of **Button**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const ButtonSlots = {
    /** The content of the element, which is its label and names it. */
    default: "",

    /** Optional content before the label, commonly an icon. */
    start: "start",

    /** Optional content after the label, commonly an icon. */
    end: "end",
} as const;

/**
 * Form participation: submit, reset, or plain button.
 *
 * @public
 */
export const ButtonType = {
    /** No default form action. */
    button: "button",

    /** Submits the associated form. */
    submit: "submit",

    /** Resets the associated form. */
    reset: "reset",
} as const;

/** @public */
export type ButtonType = (typeof ButtonType)[keyof typeof ButtonType];

/**
 * A **Button** triggers an action or submits a form. The host element is the control: it receives focus, participates in forms, and exposes a default slot for its label.
 *
 * @public
 */
export interface ButtonContract extends ContentLabelledContract {
    /**
     * When set, the button cannot be activated and is removed from the tab order.
     */
    disabled: boolean;

    /**
     * Form participation: submit, reset, or plain button.
     */
    type: ButtonType;
}

/**
 * Defaults of **Button**. A binding applies one when the author omits the property (`applyContractDefaults(ButtonDefaults, props)`).
 *
 * @public
 */
export const ButtonDefaults = {
    ...ContentLabelledDefaults,
} as const satisfies Partial<ButtonContract>;
