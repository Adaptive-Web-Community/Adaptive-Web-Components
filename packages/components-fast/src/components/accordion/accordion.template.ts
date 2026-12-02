import { elements, type ElementViewTemplate, html, slotted } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { Accordion } from "./accordion.js";

/**
 * Default Accordion template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Accordion> =
    (ds: DesignSystem) => html<Accordion>`
        <slot ${slotted({ property: "slottedElements", filter: elements() })}></slot>
    `;
