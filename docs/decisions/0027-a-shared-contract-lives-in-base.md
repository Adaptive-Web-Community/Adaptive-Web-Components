# 0027. A shared contract lives in `base`, and a component lives with the others

- Status: Accepted
- Date: 2026-12-02
- Package: components-foundation

## Context

`@adaptive-web/components-foundation` had every component as a directory of `src`, and `@adaptive-web/components-fast` has the same components under `src/components`. Two directories at the root of foundation's `src` are not components: `checkable`, which a checkbox, a switch, and a radio include, and `text-input`, which a text field, a text area, a number field, and a search include. Two more contracts of the same kind, `labelled` and `content-labelled`, lived in `src/utilities` as loose files. A reader looking for a component, or for where a shared contract goes, had to know which was which.

## Decision

- `src/components` is one directory per component, and that list is the list under `src/components` in `@adaptive-web/components-fast`.
- `src/base` holds a contract that a component includes and that is not a component: `checkable`, `text-input`, `labelled`, and `content-labelled`. Each is a directory. `label.ts`, which names a host from the `labelled` contract, lives there too.
- `src/utilities` keeps the helpers that are not a contract: focus, ARIA forwarding, form association, and the rest.

## Consequences

- A new component is a directory of `src/components`. A contract that more than one component includes is a directory of `src/base`, and it is not registered as an element.
- Each of those directories has an index, and that index is its public surface. `src/components/index.ts` and `src/base/index.ts` are what the package exports. `src/base/index.ts` also exports `label.ts`.
- An import inside the package names the file (`../../base/checkable/checkable.ts`, `../../utilities/orientation.ts`). The index is for the package entry.

## Alternatives

- **`components-base`.** It says they are components. They are the contract a component includes, and nothing constructs one on its own.
- **Leave `labelled` and `content-labelled` in `utilities`.** A utility is a helper. These are the same kind of thing as `checkable` and `text-input`: a contract, its selectors, and the documentation it is generated from.
- **Put each base in the first component that uses it**, as FAST Foundation puts `BaseCheckable` in checkbox. A radio and a switch then import from checkbox, which they are not.
