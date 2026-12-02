import type { Structure } from "../documentation/structure.js";
import type { StyleRules } from "./rule.js";

/**
 * Inputs to the style pipeline: shared structure and optional rules. An output adds its own map, such as CSS selectors.
 *
 * @public
 */
export interface StyleProfile {
    /**
     * Semantic parts shared across outputs.
     */
    readonly structure: Structure;

    /**
     * Style rules keyed by part and condition ids.
     */
    readonly rules?: StyleRules;
}
