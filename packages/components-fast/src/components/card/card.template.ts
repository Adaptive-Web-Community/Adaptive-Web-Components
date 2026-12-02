import { type ElementViewTemplate, html } from "@microsoft/fast-element";

import { DesignSystem } from "../../design-system.js";
import type { Card } from "./card.js";

/**
 * Default Card template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Card> =
    (ds: DesignSystem) => html<Card>`
        <slot></slot>
    `;
