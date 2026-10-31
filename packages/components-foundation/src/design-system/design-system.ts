import {
    adaptiveConverters,
    type AnatomyTreatments,
    type CssSelectors,
    formatRules,
    libraryTokenProperties,
    libraryTreatments,
    onFillCSS,
    type OnFillWithFill,
    renderStyleRules,
    type Structure,
    type StyleRules,
    styleRulesOnFills,
} from "@adaptive-web/adaptive-ui";
import { createReferenceLibrary, referenceAnatomyTreatments, type ReferenceLibraryTokens } from "@adaptive-web/adaptive-ui/reference";
import { type Library, ownTokensOf, pathOf, refs, toCSS } from "design-token-library";
import type { ComponentComposition } from "./composition.js";

/**
 * What {@link DesignSystem.configure} changes of a design system.
 *
 * @public
 */
export interface DesignSystemOptions<TKey extends string = string, TStatic = unknown> {
    /** The prefix of the names of the elements. */
    readonly prefix?: string;

    /** The registry that the elements are defined in. */
    readonly registry?: CustomElementRegistry;

    /** The statics of the components, such as icons, by their key. */
    readonly statics?: Map<TKey, TStatic>;

    /** The token library that the styles are rendered with. */
    readonly library?: Library.Library<any>;

    /** The treatments that the states of each component apply. */
    readonly anatomyTreatments?: AnatomyTreatments;
}

// The token of the color context, which a value on a fill is made in the context of. A library of a design system has the shape of the
// reference library.
const colorContext = refs<ReferenceLibraryTokens>().color.context;

// The sheet of the token styles of a target, the selector of its rule, the scope it has, or none for the library of the design system, and
// the CSS it has.
interface TokenSheet {
    readonly sheet: CSSStyleSheet;
    readonly selector: string;
    readonly scope: Library.Library<any> | undefined;
    readonly subscriber: Library.Subscriber<any>;
    css: string;
    pending: boolean;
}

/**
 * What brings a set of components together, whatever framework binds them: the prefix and the registry of their elements, their statics,
 * and the token library that their styles are rendered with.
 *
 * @remarks
 * The styles of the components are rendered with the token library of the design system: the rules refer to the custom properties of its
 * tokens, which {@link DesignSystem.adoptTokenStyles} writes. See `docs/decisions/0017-a-design-system-renders-the-styles-with-its-library.md`.
 * A framework's components extend it, to define their elements and to give their framework the styles.
 *
 * @public
 */
export class DesignSystem<TKey extends string = string, TStatic = unknown> {
    // The values on a fill of the components composed with this design system, for the token styles.
    private readonly _onFills = new Map<string, OnFillWithFill>();
    // The converters of the token styles, made once from the library of the design system: the custom property of a token, which an
    // expression refers to, has the same name in every scope.
    private _converters?: ReturnType<typeof adaptiveConverters>;
    private get converters(): ReturnType<typeof adaptiveConverters> {
        return (this._converters ??= adaptiveConverters(this._library));
    }
    // The custom properties of the tokens, for the style rules, made once from the library of the design system as the converters are.
    private _tokenProperties?: ReturnType<typeof libraryTokenProperties>;
    private get tokenProperties(): ReturnType<typeof libraryTokenProperties> {
        return (this._tokenProperties ??= libraryTokenProperties(this._library, { context: colorContext }));
    }
    // The sheets of the token styles, by their target.
    private readonly _tokenSheets = new Map<Document | ShadowRoot, TokenSheet>();

    constructor(
        private _prefix: string,
        private _registry: CustomElementRegistry = customElements,
        private _statics: Map<TKey, TStatic> = new Map(),
        private _library: Library.Library<any> = createReferenceLibrary(),
        private _anatomyTreatments: AnatomyTreatments = referenceAnatomyTreatments,
    ) {}

    public get prefix() {
        return this._prefix;
    }

    public get registry() {
        return this._registry;
    }

    public get statics() {
        return this._statics;
    }

    /**
     * The token library that the styles of the components are rendered with, and whose tokens {@link DesignSystem.adoptTokenStyles} writes.
     * A library of the shape of the reference library, by default `createReferenceLibrary()`.
     */
    public get library() {
        return this._library;
    }

    /**
     * The treatments that the states of each component apply, by default `referenceAnatomyTreatments`.
     */
    public get anatomyTreatments() {
        return this._anatomyTreatments;
    }

    /**
     * Overrides DesignSystem properties.
     */
    public configure(options: DesignSystemOptions<TKey, TStatic>): this {
        this._prefix = options.prefix ?? this._prefix;
        this._registry = options.registry ?? this._registry;
        this._statics = options.statics ?? this._statics;
        this._anatomyTreatments = options.anatomyTreatments ?? this._anatomyTreatments;
        if (options.library && options.library !== this._library) {
            for (const tokenSheet of this._tokenSheets.values()) {
                if (!tokenSheet.scope) {
                    this._library.unsubscribe(tokenSheet.subscriber);
                    options.library.subscribe(tokenSheet.subscriber);
                }
            }
            this._library = options.library;
            this._converters = undefined;
            this._tokenProperties = undefined;
            this.updateTokenStyles();
        }

        return this;
    }

    /**
     * Sets the element prefix.
     *
     * @remarks
     * Can be chained with other methods on the DesignSystem class.
     */
    public withPrefix(prefix: string): this {
        this._prefix = prefix;
        return this;
    }

    /**
     * The name of the element of a component in this design system: the name of its composition after the prefix.
     *
     * @param composition - The composition of the component.
     * @returns The name of the element.
     */
    protected elementName(composition: ComponentComposition<any>): string {
        return `${this._prefix}-${composition.name}`;
    }

    /**
     * Adds the statics of a component that the options of its composition give and that this design system doesn't have yet.
     *
     * @param composition - The composition of the component, with the keys of its statics.
     * @param statics - The statics of the options, by their key.
     */
    protected addStatics<TStatics extends TKey>(
        composition: ComponentComposition<TStatics>, statics?: Partial<Record<TStatics, TStatic>>
    ): void {
        for (const key of composition.statics ?? []) {
            const value = statics?.[key];
            if (value !== undefined && !this._statics.has(key)) {
                this._statics.set(key, value);
            }
        }
    }

    /**
     * Renders the style rules of a component with the token library of the design system, as CSS.
     *
     * @remarks
     * The rules address the parts of the structure. The CSS selectors map those ids, and the selectors for focus and cursor, to selectors.
     * The values on a fill of the rules are added to the token styles.
     *
     * @param structure - The structure of the component.
     * @param selectors - The CSS selectors for the structure.
     * @param styleRules - The style rules of the component.
     * @returns The CSS.
     */
    public renderStyles(structure?: Structure, selectors?: CssSelectors, styleRules: StyleRules = []): string {
        const treatments = libraryTreatments(this._library);
        const css = formatRules(renderStyleRules(styleRules, {
            tokens: this.tokenProperties,
            treatments,
            structure,
            selectors,
            anatomyTreatments: this._anatomyTreatments,
        }));

        const onFills = styleRulesOnFills(styleRules, { treatments, structure, selectors, anatomyTreatments: this._anatomyTreatments });
        if (this.addOnFills(onFills)) {
            this.updateTokenStyles();
        }

        return css;
    }

    /**
     * Writes the tokens of the library as custom properties of a document or a shadow root, with the values on a fill of the components
     * composed with this design system, and keeps them up to date as the library changes and components are composed.
     *
     * @remarks
     * A scope, like a layer, has a library of its own, which extends the library of the scope it is in. Its target, the shadow root of its
     * element, has the tokens whose values the scope changes, and the elements in it inherit the others from the scope it is in. See
     * `docs/decisions/0018-a-scope-writes-the-tokens-it-changes.md`.
     *
     * Writing the tokens of a target again replaces the ones it had.
     *
     * @param target - The document, whose `:root` has the properties, or a shadow root, whose `:host` has them.
     * @param scope - The library of the scope of the target, which extends the library of the scope it is in, or none for the library of
     * the design system, which follows the one that {@link DesignSystem.configure} gives.
     */
    public adoptTokenStyles(target: Document | ShadowRoot = document, scope?: Library.Library<any>): void {
        this.removeTokenStyles(target);
        const sheet = new CSSStyleSheet();
        const tokenSheet: TokenSheet = {
            sheet,
            selector: target instanceof Document ? ":root" : ":host",
            scope,
            // A change of the library may notify more than once at a time: the sheet is written once.
            subscriber: { onChange: () => this.scheduleWrite(tokenSheet) },
            css: "",
            pending: false,
        };
        this.write(tokenSheet);
        target.adoptedStyleSheets = [...target.adoptedStyleSheets, sheet];
        this.librariesOf(tokenSheet).forEach(library => library.subscribe(tokenSheet.subscriber));
        this._tokenSheets.set(target, tokenSheet);
    }

    /**
     * Removes the tokens that {@link DesignSystem.adoptTokenStyles} wrote to a document or a shadow root, and stops keeping them up to date.
     * For a scope whose element is disconnected.
     *
     * @param target - The document or the shadow root.
     */
    public removeTokenStyles(target: Document | ShadowRoot): void {
        const tokenSheet = this._tokenSheets.get(target);
        if (!tokenSheet) {
            return;
        }
        this.librariesOf(tokenSheet).forEach(library => library.unsubscribe(tokenSheet.subscriber));
        target.adoptedStyleSheets = target.adoptedStyleSheets.filter(sheet => sheet !== tokenSheet.sheet);
        this._tokenSheets.delete(target);
    }

    /**
     * The custom properties of the tokens of the library, and of the values on a fill of the components composed with this design system,
     * as a rule of CSS.
     *
     * @remarks
     * The rule of a scope has the tokens that its library changes, which it tells with `ownTokensOf()`: the tokens whose values it sets and the
     * tokens that refer to them, through other tokens too. A property that refers to another
     * (`calc(var(--a) * 2)`) is resolved where it is written, so the scope declares it again when it refers to a token that it changes.
     *
     * @param selector - The selector of the rule, like `:root`.
     * @param scope - The library of a scope, or none for the library of the design system.
     * @returns The rule.
     */
    public tokenStyles(selector: string, scope?: Library.Library<any>): string {
        if (!scope) {
            return `${selector}{${this.declarations(this._library)}}`;
        }
        // The tokens of the scope that aren't its ancestor's, the ones it sets and the ones that depend on them.
        const own = new Set(ownTokensOf(scope));
        const changed = new Set(Array.from(own, token => token.name));
        const tokens = toCSS(scope, { converters: this.converters, filter: token => own.has(token) });
        // A value on a fill is made of the token and of the fill, and changes with either.
        const onFills = Array.from(this._onFills.values()).filter(
            ({ token, fill }) => changed.has(pathOf(token).join(".")) || changed.has(pathOf(fill).join("."))
        );
        return `${selector}{${tokens}${onFillCSS(scope, onFills, { context: colorContext })}}`;
    }

    /**
     * Runs work after the updates already queued, so a change of a library and a render that follows it write the token styles once.
     * A framework's design system runs it in that framework's update queue.
     */
    protected enqueue(work: () => void): void {
        queueMicrotask(work);
    }

    // The declarations of the custom properties of a library, its tokens and the values on a fill.
    private declarations(library: Library.Library<any>): string {
        const tokens = toCSS(library, { converters: this.converters });
        const onFills = onFillCSS(library, this._onFills.values(), { context: colorContext });
        return `${tokens}${onFills}`;
    }

    // The libraries whose changes change the styles of a sheet: the library of the design system, or of the scope. A scope follows the
    // library it inherits from, which notifies the tokens it changes.
    private librariesOf(tokenSheet: TokenSheet): Library.Library<any>[] {
        return [tokenSheet.scope ?? this._library];
    }

    private scheduleWrite(tokenSheet: TokenSheet): void {
        if (tokenSheet.pending) {
            return;
        }
        tokenSheet.pending = true;
        // After the updates that were queued before it: a change of a scope is often followed by one that its element makes when it
        // renders, like the color of a block of a background, and the sheet is written once for both.
        this.enqueue(() => {
            tokenSheet.pending = false;
            this.write(tokenSheet);
        });
    }

    private write(tokenSheet: TokenSheet): void {
        const css = this.tokenStyles(tokenSheet.selector, tokenSheet.scope);
        if (css !== tokenSheet.css) {
            tokenSheet.css = css;
            tokenSheet.sheet.replaceSync(css);
        }
    }

    private addOnFills(onFills: readonly OnFillWithFill[]): boolean {
        let added = false;
        for (const onFill of onFills) {
            const key = `${pathOf(onFill.token).join(".")} on ${pathOf(onFill.fill).join(".")} ${onFill.activeFollowsRest === true}`;
            if (!this._onFills.has(key)) {
                this._onFills.set(key, onFill);
                added = true;
            }
        }
        return added;
    }

    private updateTokenStyles(): void {
        for (const tokenSheet of this._tokenSheets.values()) {
            this.write(tokenSheet);
        }
    }
}
