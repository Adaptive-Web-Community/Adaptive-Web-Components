import { elements, type ElementViewTemplate, html, slotted } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { Menu } from "./menu.js";

/**
 * Default Menu template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Menu> =
    (ds: DesignSystem) => html<Menu>`
        <slot ${slotted({ property: "slottedElements", filter: elements() })}></slot>
    `;
