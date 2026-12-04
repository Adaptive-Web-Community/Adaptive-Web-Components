import type { AccessibilitySection } from "./accessibility.js";
import type { CapabilitiesSection } from "./capabilities.js";
import type { ChangelogSection } from "./changelog.js";
import type { ContractSection } from "./contract.js";
import type { DisambiguationSection } from "./disambiguation.js";
import type { GovernanceSection } from "./governance.js";
import type { IdentitySection } from "./identity.js";
import type { KnownIssuesSection } from "./known-issues.js";
import { type StructureSection, validatePartWhens, validateStructureSlots } from "./structure.js";
import type { UsageSection } from "./usage.js";

/**
 * Adaptive Web reference documentation profile: required {@link IdentitySection} and optional first-party sections.
 *
 * @remarks
 * Each section type accepts a generic for extended slice values; defaults are the reference shapes. Consumers may define
 * their own intersections of section types. APIs constrain inputs with minimum reference types they need, not this full profile.
 *
 * @public
 */
export type Documentation =
    IdentitySection &
    GovernanceSection &
    DisambiguationSection &
    StructureSection &
    ContractSection &
    AccessibilitySection &
    CapabilitiesSection &
    UsageSection &
    KnownIssuesSection &
    ChangelogSection;
/**
 * Defines a documentation record, keeping the literal ids and kinds.
 *
 * @remarks
 * A plain annotation or `satisfies` widens the `id` of a contract property to `string`. The literals are kept here, so parts and conditions
 * can be checked against this record. A part's {@link ElementPartDefinition.when} is checked against the contract, and a slot the structure places is checked to be a slot of the contract.
 *
 * @param documentation - The documentation record
 * @returns The same record, with its literal types
 * @throws If a part is present when a property the contract doesn't have, or by an operator that property can't be tested with, or if the
 * structure places a slot that the contract doesn't have
 *
 * @public
 */
export function defineDocumentation<const T extends Documentation>(documentation: T): T {
    if (documentation.structure !== undefined) {
        validatePartWhens(documentation.structure, documentation.contract);
        validateStructureSlots(documentation.structure, documentation.contract);
    }
    return documentation;
}
