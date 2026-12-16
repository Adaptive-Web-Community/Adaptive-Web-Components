/* eslint-disable */
// This file is generated from src/components/radio/radio.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

import { CheckableDefaults, type CheckableContract } from "../../base/checkable/checkable.contract.generated.js";

/**
 * Part names of **Radio**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const RadioParts = {
    /** The circle, with the checked indicator. */
    control: "control",

    /** The `label` slot or `label` attribute text that names the radio. */
    label: "label",
} as const;

/**
 * Slot names of **Radio**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const RadioSlots = {
    /** Replaces the `label` attribute when the label needs more than plain text. */
    label: "label",

    /** Replaces the default checked glyph in the control part. */
    checkedIndicator: "checked-indicator",
} as const;

/**
 * A **Radio** is one option in a radio group (`role="radio"`). The host is the radio and the form control through `ElementInternals`.
 *
 * @public
 */
export interface RadioContract extends CheckableContract {
    /**
     * Whether its radio group is read only, which makes it read only.
     */
    groupReadOnly: boolean;

    /**
     * Whether its radio group is disabled, which disables it. The radio's own `disabled` attribute is the author's.
     */
    groupDisabled: boolean;
}

/**
 * Defaults of **Radio**. A binding applies one when the author omits the property (`applyContractDefaults(RadioDefaults, props)`).
 *
 * @public
 */
export const RadioDefaults = {
    ...CheckableDefaults,
} as const satisfies Partial<RadioContract>;
