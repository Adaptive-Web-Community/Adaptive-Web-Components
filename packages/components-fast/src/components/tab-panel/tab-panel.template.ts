import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { TabPanel } from "./tab-panel.js";

/**
 * Default Tab Panel template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<TabPanel> =
    (ds: DesignSystem) => html<TabPanel>`
        <slot></slot>
    `;
