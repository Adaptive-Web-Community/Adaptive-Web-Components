import {
    type SerializableAnatomy,
} from "../styles/anatomy.js";
import { InteractiveState } from "../interactive.js";
import { deserializeOnFill, isSerializableOnFill, type OnFill, type SerializableOnFill } from "../styles/on-fill.js";
import { type StyleProperties, type StyleValues } from "../styles/properties.js";
import { type StyleRule, type StyleRuleTarget } from "../styles/rule.js";
import { isTreatmentRef, type TreatmentRef } from "../styles/treatment-token.js";
import { type ResolvedTokenName, resolveTokenName } from "../token-names.js";
import { refAt } from "../token-ref.js";
import { type CompileContext, type CompileWarn } from "./context.js";
import { type CompileStyleSheet } from "./stylesheet.js";

function knownPart(anatomy: SerializableAnatomy, part: string | undefined): boolean {
    return part === undefined || anatomy.parts[part] !== undefined;
}

/**
 * Reads a JSON anatomy into the one compile shape: a structure of part ids, CSS selectors, and style rules. The same compiler renders that
 * shape. The names and treatments come from a {@link CompileContext}.
 *
 * @deprecated An anatomy written as JSON. Author structure, rules, and {@link CssSelectors}, and compile those.
 * @public
 */
export function jsonToStyleSheet(
    obj: SerializableAnatomy,
    context: CompileContext,
    warn?: CompileWarn,
): CompileStyleSheet {
    const report = warn ?? (() => undefined);
    const tokenOf = (name: string): ResolvedTokenName | undefined => {
        const found = resolveTokenName(context.names, name);
        if (found?.renamed) {
            report(`The token "${name}" was renamed to "${found.name}", update the source.`);
        }
        if (found !== undefined && found.deprecated !== false) {
            const why = typeof found.deprecated === "string" ? ` ${found.deprecated}` : "";
            report(`The token "${found.name}" is deprecated.${why}`);
        }
        return found;
    };

    const propertyValue = (value: string): StyleValues | undefined => {
        const found = tokenOf(value);
        if (found === undefined) {
            return value;
        }
        if (found.state === undefined) {
            return refAt(found.path);
        }
        if (found.state === InteractiveState.rest) {
            return { rest: refAt(found.path) };
        }
        report(`The token "${value}" is a state of an interactive token, which only its rest can be used as, skipping.`);
        return undefined;
    };

    const treatmentOf = (name: string): TreatmentRef | undefined => {
        const found = tokenOf(name);
        if (found === undefined || found.state !== undefined) {
            return undefined;
        }
        const ref = refAt(found.path);
        return isTreatmentRef(context.library, ref) ? ref : undefined;
    };

    const onFillValue = (value: SerializableOnFill, property: string): OnFill | undefined => {
        const pathOf = (name: string): string | undefined => {
            const found = tokenOf(name);
            if (found === undefined || found.state !== undefined) {
                report(`Unknown token "${name}" in the value on a fill of ${property}, skipping.`);
                return undefined;
            }
            return found.path.join(".");
        };
        const token = pathOf(value.token);
        const fill = value.fill === undefined ? undefined : pathOf(value.fill);
        if (token === undefined || (value.fill !== undefined && fill === undefined)) {
            return undefined;
        }
        return deserializeOnFill({ ...value, token, ...(fill !== undefined && { fill }) });
    };

    const warnUnknownPart = (partName: string, partContext: string): void => {
        report(`Unknown part "${partName}" in ${partContext}, skipping.`);
    };

    const focus = obj.focus === undefined ? undefined : {
        focusTarget: { ...obj.focus.focusTarget },
        ...(obj.focus.resetTarget !== undefined ? { resetTarget: { ...obj.focus.resetTarget } } : {}),
    };
    if (focus !== undefined && !knownPart(obj, focus.focusTarget.part)) {
        warnUnknownPart(focus.focusTarget.part ?? "", "focus.focusTarget");
    }
    const focusSelectors = focus !== undefined && knownPart(obj, focus.focusTarget.part)
        ? {
            focusTarget: focus.focusTarget,
            ...(focus.resetTarget !== undefined && knownPart(obj, focus.resetTarget.part) ? { resetTarget: focus.resetTarget } : {}),
        }
        : undefined;
    if (focus?.resetTarget !== undefined && !knownPart(obj, focus.resetTarget.part)) {
        warnUnknownPart(focus.resetTarget.part ?? "", "focus.resetTarget");
    }

    const cursor = obj.cursor === false || obj.cursor === undefined ? obj.cursor : { ...obj.cursor };
    if (cursor && typeof cursor === "object" && cursor.part !== undefined && !knownPart(obj, cursor.part)) {
        warnUnknownPart(cursor.part, "cursor");
        cursor.part = undefined;
    }

    const sheet: CompileStyleSheet = {
        structure: {
            parts: Object.fromEntries(Object.keys(obj.parts).map(id => [id, {}])),
        },
        selectors: {
            ...(obj.context !== undefined ? { contextSelector: obj.context } : {}),
            conditionSelectors: obj.conditions,
            partSelectors: obj.parts,
            ...(obj.interactivity !== undefined ? { interactivity: obj.interactivity } : {}),
            ...(focusSelectors !== undefined ? { focus: focusSelectors } : {}),
            ...(cursor !== undefined ? { cursor } : {}),
        },
        rules: obj.styleRules.flatMap(style => {
            if (!knownPart(obj, style.part)) {
                warnUnknownPart(style.part ?? "", "style rule");
                return [];
            }

            const treatments = [...(style.styles ?? []), ...(style.treatments ?? [])].flatMap(name => {
                const treatment = treatmentOf(name);
                if (treatment === undefined) {
                    report(`Unknown treatment "${name}" in style rule, skipping.`);
                    return [];
                }
                return [treatment];
            });

            const properties: StyleProperties = {};
            if (style.properties) {
                for (const [target, value] of Object.entries(style.properties)) {
                    properties[target] = isSerializableOnFill(value) ? onFillValue(value, target) : propertyValue(value);
                }
            }

            const target: StyleRuleTarget = {
                ...(style.contextCondition !== undefined ? { conditions: style.contextCondition } : {}),
                stateOnContext: style.stateOnContext,
                ...(style.part !== undefined ? { part: style.part } : {}),
            };

            const rule: StyleRule = {
                target,
                treatments,
                properties,
            };

            return [rule];
        }),
    };

    return sheet;
}
