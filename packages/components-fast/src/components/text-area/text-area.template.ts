import { elements, type ElementViewTemplate, html, ref, slotted } from "@microsoft/fast-element";
import { TextAreaParts, TextAreaSlots } from "@adaptive-web/components-foundation";
import { DesignSystem } from "../../design-system.js";
import type { TextArea } from "./text-area.js";

/**
 * Default Text Area template: the label, and the native `<textarea>`, whose attributes the element's controller writes.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<TextArea> =
    (ds: DesignSystem) => html<TextArea>`
        <label class=${(_) => TextAreaParts.label} part=${(_) => TextAreaParts.label} for="control" ?hidden="${x => !x.label && !x.labelElements.length}">
            <slot name=${(_) => TextAreaSlots.label} ${slotted({ property: "labelElements", filter: elements() })}>${x => x.label}</slot>
        </label>
        <textarea class=${(_) => TextAreaParts.control} part=${(_) => TextAreaParts.control} id="control" ${ref("control")}></textarea>
    `;
