# Decisions

The decisions that shape the code and that the code can't explain by itself, with why they were made and what else was considered. They are
[architecture decision records](https://adr.github.io/): short, numbered, and not edited after they are accepted. A decision that changes is
a new record that says it supersedes the old one.

## When to write one

When a reader of the code would ask "why is it like this?" and the answer is a choice between real options, and not a convention that is
obvious from the code or a detail of one file. A rename or a bug fix is not one. A change in the shape of a value that every consumer sees is.

A record is for a decision that crosses files or packages, or whose reason outlives the code. How a module works is a `README.md` next to
it, and the reason for a line is a comment, which can link to a record by its number (`See docs/decisions/0001-...`).

## How

Copy [`0000-template.md`](0000-template.md), take the next number, and keep it to a page. Put the status at the top: `Proposed` for what is
being tried and not settled, `Accepted`, or `Superseded by NNNN`. The pull request that makes the change adds the record, so a review sees the
reason with the code.

## Records

| | Decision | Status |
| --- | --- | --- |
| [0001](0001-colors-are-plain-data.md) | Colors, palettes, and gradients are plain data with functions | Accepted |
| [0002](0002-deprecated-names-for-the-beta.md) | The 1.0 beta keeps deprecated names in one file, with a ledger | Accepted |
| [0003](0003-migrate-behind-an-exclusion-frontier.md) | Migrate in steps, with what isn't migrated excluded from the build | Accepted |
| [0004](0004-derived-values-are-expressions.md) | A value calculated from other tokens is an expression, written as `calc()` | Accepted |
| [0005](0005-a-type-ramp-is-a-ramp.md) | A type ramp is a ramp, whether its values are fixed or come from a scale | Accepted |
| [0006](0006-interactive-values-are-one-token.md) | The values of an interactive element are one composite token | Accepted |
| [0008](0008-disabled-is-fixed-in-tokens.md) | The disabled color is fixed in tokens, shared by the recipes | Accepted |
| [0009](0009-component-behavior-is-framework-neutral.md) | The behavior of a component is framework-neutral, and each framework binds it | Accepted |
| [0010](0010-a-control-is-its-host-element.md) | A control is its host element, made a form control through ElementInternals | Accepted |
| [0011](0011-styles-render-to-css-without-fast.md) | Styles render to rules of CSS, without FAST, and refer to tokens by ref | Accepted |
| [0012](0012-a-treatment-is-a-named-set-of-style-properties.md) | A treatment is a named set of style properties, as plain data | Accepted, its pairs superseded by 0013, its names by 0015 |
| [0013](0013-a-value-on-a-fill-is-made-in-the-context-of-the-fill.md) | A value on a fill is made in the context of the fill, for the pairs the treatments have | Accepted, its explicit pairs superseded by 0028 |
| [0014](0014-a-names-history-is-kept-with-what-it-names.md) | A name's history is kept with what it names | Accepted |
| [0015](0015-a-treatment-is-a-token.md) | A treatment is a token, named in the group it styles | Accepted |
| [0016](0016-a-control-is-labelled-as-its-native-element-is.md) | A control is labelled as its native element is | Accepted |
| [0017](0017-a-design-system-renders-the-styles-with-its-library.md) | A design system renders the styles of its components with its token library, in FAST | Accepted |
| [0018](0018-a-scope-writes-the-tokens-it-changes.md) | A scope writes the tokens it sets and the tokens that depend on them | Accepted |
| [0021](0021-the-aui-cli-is-its-own-package.md) | The `aui` CLI is `@adaptive-web/adaptive-ui-cli`; the library has the compile API | Accepted |
| [0022](0022-component-documentation-layers.md) | Component documentation is layered: structure, binding, rules, and usage | Accepted, its renderer adapter superseded by 0025, its optional properties by 0034 |
| [0025](0025-style-rules-address-parts.md) | Style rules address parts, and a selector map is a CSS output | Accepted, its structure-to-anatomy adapters superseded by 0026 |
| [0026](0026-legacy-anatomy-is-read-into-structure.md) | Legacy anatomy is read into structure, and the compiler has one path | Accepted |
| [0023](0023-a-token-is-offered-for-what-it-is-intended-for.md) | A token is offered for what it is intended for, or else for what its type can be | Accepted |
| [0024](0024-the-designer-overrides-the-given-tokens.md) | The designer overrides the given tokens, as strings parsed by their type | Accepted |
| [0027](0027-a-shared-contract-lives-in-base.md) | A shared contract lives in `base`, and a component lives with the others | Accepted |
| [0028](0028-a-part-is-present-when-a-contract-property-says-so.md) | A part is present when a contract property says so | Accepted |
| [0029](0029-a-structure-places-slots-and-a-component-part-is-its-own.md) | A structure places slots, and a part that is a component is its own | Accepted, its selector for a component part superseded by 0033 |
| [0030](0030-a-fill-is-the-context-of-its-content.md) | A fill is the color context of what is on it, found as the styles are rendered | Accepted, its child state selectors superseded by 0031 |
| [0031](0031-a-part-presents-as-interactive-when-it-says-so.md) | A part presents as interactive when it says so | Accepted |
| [0032](0032-a-propertys-default-is-part-of-its-contract.md) | A property's default is part of its contract, and a binding applies that default | Accepted, its `nullable` name superseded by 0034 |
| [0033](0033-a-component-part-has-no-selector.md) | A part that is a component has no selector of its own | Accepted |
| [0034](0034-an-optional-property-is-written-for-its-platform.md) | An optional property is written for its platform | Accepted |
