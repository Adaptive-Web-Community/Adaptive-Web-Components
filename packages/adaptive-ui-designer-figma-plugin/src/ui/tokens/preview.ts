import { AdaptiveDesignSystem } from "@adaptive-web/components-fast";
import { AdaptiveDesignToken, atName, evaluate, formatValue, Interactivity, isInteractiveSet, StyleProperty, type StyleValues } from "@adaptive-web/adaptive-ui";
import { propertiesOfTreatment } from "./evaluator.js";
import { library, tokens } from "./library.js";

/**
 * Gets the value of a token in the library of the plugin, as it is shown: the value at rest of an interactive token, and a calculation
 * as its result.
 *
 * @param name - The name of the token
 * @returns The value as CSS, or nothing for a name that isn't a token
 */
export function tokenValueAsString(name: string): string | undefined {
    try {
        const token = atName<{ readonly $type: string; readonly $value: unknown }>(library.tokens, name);
        const set = isInteractiveSet(token.$value) ? token.$value.rest : token.$value;
        const value = token.$type === AdaptiveDesignToken.expression ? evaluate(set as Parameters<typeof evaluate>[0], library) : set;
        return value === undefined || value === null ? undefined : formatValue(value);
    } catch {
        return undefined;
    }
}

// The style properties that a small swatch shows.
const previewProperties: ReadonlySet<string> = new Set([
    StyleProperty.backgroundFill,
    StyleProperty.foregroundFill,
    StyleProperty.borderFillTop,
    StyleProperty.borderThicknessTop,
    StyleProperty.borderStyleTop,
    StyleProperty.cornerRadiusTopLeft,
    StyleProperty.fontFamily,
    StyleProperty.fontSize,
    StyleProperty.fontWeight,
    StyleProperty.fontStyle,
    StyleProperty.shadow,
]);

// A swatch is always interactive, so the states of a treatment show on it. The context is more specific than the glyph it is in.
const swatchStructure = { parts: { swatch: {} } };
const swatchSelectors = {
    contextSelector: ":host(:not([foo]))",
    conditionSelectors: {},
    partSelectors: { swatch: ".swatch" },
    interactivity: Interactivity.always,
};
const swatchTarget = { part: "swatch" };

/**
 * The styles of a swatch, as the design system gives them, which are the elements of its copy of `fast-element`.
 */
export type TreatmentPreviewStyles = ReturnType<typeof AdaptiveDesignSystem.assembleStyles>;

const treatmentStyles = new Map<string, TreatmentPreviewStyles>();

/**
 * Gets the styles of a swatch for a treatment: the rules that the properties of the treatment that a small swatch shows are rendered to, as
 * they are for a component, with the states of the tokens.
 *
 * @remarks
 * The properties of a treatment that are only fonts have no foreground to show them with, which is given.
 *
 * @param name - The name of the treatment
 * @returns The styles of the part `swatch`
 */
export function treatmentPreviewStyles(name: string): TreatmentPreviewStyles {
    const cached = treatmentStyles.get(name);
    if (cached !== undefined) {
        return cached;
    }
    const properties: Record<string, StyleValues> = {};
    for (const [property, value] of propertiesOfTreatment(name) ?? []) {
        if (previewProperties.has(property)) {
            properties[property] = value;
        }
    }
    if (properties[StyleProperty.fontFamily] !== undefined && properties[StyleProperty.foregroundFill] === undefined) {
        properties[StyleProperty.foregroundFill] = tokens.color.neutral.stroke.strong;
    }
    const styles = AdaptiveDesignSystem.assembleStyles([], swatchStructure, swatchSelectors, { styleRules: [{ target: swatchTarget, properties }] });
    treatmentStyles.set(name, styles);
    return styles;
}
