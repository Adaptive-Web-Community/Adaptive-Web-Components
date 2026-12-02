import { elements, type ElementViewTemplate, html, slotted } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { TreeView } from "./tree-view.js";

/**
 * Default Tree View template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<TreeView> =
    (ds: DesignSystem) => html<TreeView>`
        <slot ${slotted({ property: "slottedElements", filter: elements() })}></slot>
    `;
