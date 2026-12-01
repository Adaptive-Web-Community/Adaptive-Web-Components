import { attr, css, customElement, FASTElement, html, observable, when } from "@microsoft/fast-element";
import { InteractiveState } from "@adaptive-web/adaptive-ui";
import { properties, stateVar } from "../../tokens/library.js";
import { TokenGlyphValueType } from "../token-glyph/index.js";

// TODO, make a button
const template = html<StyleTokenItem>`
    <template>
        <span
            class="content"
            role=${x => (x.contentButton ? "button" : null)}
            @click="${(x, c) => x.handleContentClick(c.event)}"
        >
            ${(x) => x.title}
        </span>
        ${when(
            (x) => x.glyphType || x.treatment,
            html`
                <designer-token-glyph
                    circular
                    :value=${(x) => x.value}
                    :treatment=${(x) => x.treatment}
                    :valueType=${(x) => (x.treatment ? null : (x.glyphType ?? TokenGlyphValueType.background))}
                    ?icon=${(x) => !!x.treatment && x.glyphType === TokenGlyphValueType.foreground}
                    ?interactive=${(x) => !!x.treatment}
                >
                </designer-token-glyph>
            `,
            html`
                <span class="value">${(x) => x.value}</span>
            `
        )}
        <slot name="actions"></slot>
    </template>
`;

const styles = css`
    :host {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .content {
        display: flex;
        justify-content: space-between;
        flex-grow: 1;
        border-radius: ${properties.shape.cornerRadius.default.var};
        color: ${properties.color.neutral.stroke.strong.var};
        padding: 8px 4px;
    }

    .value {
        /* Needs a better UI, but cap for long values like font family */
        max-width: 50%;
    }

    .content,
    .value {
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
    }

    .content[role="button"]:hover {
        background: ${stateVar(properties.color.neutral.fill.stealth, InteractiveState.hover)};
        cursor: pointer;
    }
`;

@customElement({
    name: "designer-style-token-item",
    template,
    styles,
})
export class StyleTokenItem extends FASTElement {
    @attr
    public title: string = "";

    @attr
    public value: string | null = null;

    @attr
    public glyphType?: TokenGlyphValueType;

    @attr({ attribute: "content-button", mode: "boolean" })
    public contentButton: boolean = false;

    /**
     * The name of a treatment that the swatch shows, instead of the value of a token.
     */
    @observable
    public treatment?: string;

    public handleContentClick(event: Event): void {
        this.$emit("itemClick", event);
    }
}
