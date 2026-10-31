import { html, type TemplateResult } from "lit";
import type { DesignSystem } from "../../design-system.js";
import type { Accordion } from "./accordion.js";

/**
 * Default Accordion template.
 * @public
 */
export const template: (ds: DesignSystem) => (x: Accordion) => TemplateResult =
    (ds: DesignSystem) => (x: Accordion) => html`
        <slot></slot>
    `;