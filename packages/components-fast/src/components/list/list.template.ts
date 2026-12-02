import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { List } from "./list.js";

/**
 * Default List template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<List> =
    (ds: DesignSystem) => html<List>`
        <slot></slot>
    `;
