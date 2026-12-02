import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { Tooltip } from "./tooltip.js";

/**
 * Default Tooltip template. The element is the popover, in the top layer, placed next to its anchor by the template's styles.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Tooltip> =
    (ds: DesignSystem) => html<Tooltip>`
        <slot></slot>
    `;
