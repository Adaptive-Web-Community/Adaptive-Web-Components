import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { ListItem } from "./list-item.js";

/**
 * Default List Item template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<ListItem> =
    (ds: DesignSystem) => html<ListItem>`
        <slot></slot>
    `;
