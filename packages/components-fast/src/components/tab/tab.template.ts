import { type ElementViewTemplate, html } from "@microsoft/fast-element";
import { TabParts, TabSlots } from "@adaptive-web/components-foundation";
import { DesignSystem } from "../../design-system.js";
import type { Tab } from "./tab.js";

/**
 * Default Tab template.
 * @public
 */
export const template: (ds: DesignSystem) => ElementViewTemplate<Tab> =
    (ds: DesignSystem) => html<Tab>`
        <template @click="${x => x.handleClick()}">
            <slot name=${(_) => TabSlots.start}></slot>
            <span class=${(_) => TabParts.content} part=${(_) => TabParts.content}>
                <slot></slot>
            </span>
            <slot name=${(_) => TabSlots.end}></slot>
        </template>
    `;
