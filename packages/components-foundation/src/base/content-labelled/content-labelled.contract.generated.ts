/* eslint-disable */
// This file is generated from src/base/content-labelled/content-labelled.documentation.ts by @adaptive-web/adaptive-ui. Do not edit directly.

/**
 * Slot names of **Content Labelled**.
 *
 * @remarks
 * Keys are structure ids; values are kebab-case.
 *
 * @public
 */
export const ContentLabelledSlots = {
    /** The content of the element, which is its label and names it. */
    default: "",
} as const;

/**
 * An element labelled by its content: one whose native element is named by its content (a `<button>`, an `<a>`).
 *
 * @remarks
 * Its label is the content of its default slot, so it has no `label` attribute and no `label` slot.
 *
 * See `docs/decisions/0016-a-control-is-labelled-as-its-native-element-is.md`.
 *
 * @public
 */
export interface ContentLabelledContract {
    /**
     * Whether its label, the content of its default slot, is hidden, as for a control that shows only an icon. The label still names it.
     */
    hideLabel: boolean;
}

/**
 * Defaults of **Content Labelled**. A binding applies one when the author omits the property (`applyContractDefaults(ContentLabelledDefaults, props)`).
 *
 * @public
 */
export const ContentLabelledDefaults = {} as const satisfies Partial<ContentLabelledContract>;
