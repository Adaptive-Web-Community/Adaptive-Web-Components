import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { Divider } from "./divider.js";

/**
 * Default Divider template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Divider> =
    (ds: DesignSystem) => html<Divider>`
        <slot></slot>
    `;
