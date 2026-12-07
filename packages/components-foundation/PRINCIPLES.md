# Principles of the components

How every component is built, so that the set works the same way. Each principle names the components that apply it now; a new component
applies them too, or says here why it doesn't. The decisions that cross packages are records in `docs/decisions/` and are linked.

## Layers

1. **The components need a modern browser**, and use the platform's features without fallbacks: `ElementInternals`, custom states, ARIA
   element reflection, popovers, CSS anchor positioning, and the invoker commands.
   Used by: all.
2. **Contract, behavior, binding.** The contract (an interface of the element's properties, its enumerations, its parts) and the behavior (a
   controller) are in this package, with no framework and no design system. A framework's binding implements the contract, has the template,
   and wires the lifecycle. ([0009](../../docs/decisions/0009-component-behavior-is-framework-neutral.md))
   Used by: all but Card, which has no behavior and no parts, so it has nothing to share and no contract here: its binding is an element with
   a default slot.
3. **A controller doesn't observe.** The binding observes with its framework's own reactivity and calls the controller's method for each
   change (`setItems`, `expandModeChanged`, `itemExpandedChanged`), and `connect` and `disconnect` with the element's lifecycle. What isn't
   in the contract, such as the author's ARIA to forward, the controller observes itself.
   Used by: Accordion, Button; Anchor (its `AriaForwardingController` observes the author's ARIA); Tablist, Toolbar, Listbox, Select, Picker,
   Menu, Menu Item, Tree View (it observes the items under its own, and their `expanded` and `selected`), Slider,
   Data Grid (it observes the `tabindex` of the controls in its cells).
4. **A controller gets only what it uses**, as a narrow type (`ButtonInternals` is the role, the form, and the states of `ElementInternals`), so
   it can be tested without a browser feature it doesn't need.
   Used by: Button.
5. **Behavior without state or lifecycle is a function**, not a controller.
   Used by: Accordion Item (`toggleAccordionItem`), Progress and Progress Ring (`progressPercent`), Tab (`selectTab`),
   Breadcrumb (`setBreadcrumbItems`), Tree Item (`toggleTreeItem`, `selectTreeItem`, `placeTreeItems`), Slider (`sliderPercent`),
   Radio Group, Slider, and Listbox (`labelHost`).
6. **Components with the same behavior have one contract**, and a template each.
   Used by: Progress and Progress Ring (`ProgressElement`).
7. **Behavior that several components share is a controller of its own**, which their controllers use or extend.
   Used by: `SpacePressController` (Button, Checkbox, Switch, Radio), `CheckableController` (Checkbox, Switch, Radio),
   `TextInputController` (Text Field, Text Area, Number Field, Search), `InvokerController` (Button),
   `RovingFocusController` (Radio Group, Tablist, Toolbar, Menu, Tree View), `OptionListController` (Listbox, Select, Picker).
8. **The controller writes what the contract gives a native element**, not the template: the native element's state (its validity) is then
   right as soon as an attribute changes, and each framework's template has the bare element.
   Used by: Text Field (its `<input>`), Text Area (its `<textarea>`), Number Field (its `<input type="number">`),
   Search (its `<input type="search">`), Picker (its input, and the values it renders), Calendar (its grid, which it renders).

## Elements and roles

9. **A control is its host element.** Its role and its form association are `ElementInternals`', and it takes focus itself. No native element
   inside, and no proxy element in the light DOM. ([0010](../../docs/decisions/0010-a-control-is-its-host-element.md))
   Used by: Button, Checkbox, Switch, Radio, Listbox, Slider (its thumb and track are its parts), and Tab, Menu Item, and Tree Item,
   which are their hosts though they aren't form controls.
10. **A control is labelled as its native element is.** One whose native element is labelled from outside, by a `<label>` (an `<input>`,
    a `<select>`, a `<textarea>`), has a label of its own: the `label` attribute, or the `label` slot for more than text, in a `label` part
    that is hidden when it is empty. Its default slot is never the label, only its items. One whose native element is named by its content (a
    `<button>`, an `<a>`, an `<option>`) is labelled by its default slot. `hide-label` hides either label, which still names the element.
    An outside `<label for>` works too. ([0016](../../docs/decisions/0016-a-control-is-labelled-as-its-native-element-is.md))
    Used by: Checkbox, Switch, Radio (named by their content, the label), Text Field (its label is a `<label for>` of its input), Text Area,
    Number Field, Search, Picker (as the text field), Select and Calendar (by a fixed id in the shadow root), Radio Group, Slider, Listbox
    (their host has the role, so the label names it through `ElementInternals`, with `labelHost`); Button and Anchor (by their content).
11. **A link, a text field, or a dialog wraps the native element.** What the browser does for a link (its context menu, opening it in a new
    tab, its URL, `:visited`), a text field (selection, input methods, spelling, autofill), or a dialog (the top layer, the inert page, focus
    moved in and back) can't be done for a custom element, so the native element is inside and has the role. A text field's host is still the
    form control, through `ElementInternals`.
    Used by: Anchor, Text Field, Text Area, Number Field, Search, Dialog,
    Breadcrumb Item (its link is the Anchor's). Next: the links of a menu, Picker (its input).
12. **A control with a popup has its role in its shadow root, next to the popup.** A combobox references its popup (`aria-controls`), and an
    ARIA reference can't point from a host into its own shadow root, so the combobox is an element of the shadow root, beside the listbox
    popover. The host stays the form control, and delegates its focus to the combobox.
    Used by: Select (its combobox and listbox), Picker (its native input, and listbox).
13. **An element that invokes a command does it as a native button**: `commandfor` and `command` (the Invoker Commands API), a cancelable
    `command` event at the target first, then the native default for a popover or a `<dialog>`, with the invoker as the popover's source and
    anchor. A component whose native element would answer a command answers it from its host (a dialog's `show-modal`), since a native
    button's built-in commands work only on native elements; from a native button, the same command with `--`.
    Used by: Button (it invokes, with the `InvokerController`), Dialog (it answers), Menu (opened by a button, the anchor of its popover).
14. **A floating element is a popover**, in the top layer, shown with the element it belongs to as its source, which is its implicit anchor,
    and placed by CSS anchor positioning in the styles: nothing is written to the anchor, and nothing is positioned by script.
    Used by: Tooltip, and the popovers a Button opens, Select (its listbox, `auto`, with the combobox as its source), Picker (its listbox,
    with the field as its source), Menu (the author's `popover`; a submenu's, given by its item when the author gave none).
15. **A pattern that nests roles uses native elements in the shadow root for the inner ones**, and the host has no role: the accordion item's
    heading is a `role="heading"` element with a native `<button>` in it.
    Used by: Accordion Item, Breadcrumb (its list, inside the landmark that the host is), Calendar (its `<table role="grid">`,
    and its buttons).
16. **The author's ARIA is on the host.** Where the host has the role, it reaches it as written, and nothing is copied. Where a native
    element inside has the role, the `AriaForwardingController` forwards it there.
    Used by: Button (as written), Anchor (forwarded to its link), Text Field (forwarded to its input), Text Area, Number Field, Search,
    Dialog (forwarded to its `<dialog>`), Breadcrumb Item (forwarded to its link), Select (forwarded to its combobox),
    Picker (forwarded to its input).
17. **The default ARIA of a host is a function of its properties** (a `DefaultAria`), which the binding assigns to the element's
    `ElementInternals` when one of those properties changes. An attribute the author puts on the host overrides it, as the platform does, so
    the default needs no property to turn it off (`role="presentation"` on a divider). In the value, a property that is absent is left as it
    is, and `null` clears one. A component that has a controller has the controller set it.
    Used by: Avatar (`img`, named by `name`), Divider (`separator`, in its orientation), Progress and Progress Ring (`progressbar`,
    with its values), Skeleton (hidden), Radio Group (`radiogroup`, in its orientation, through its controller), Tablist (`tablist`,
    in its orientation, through its controller), Tab (`tab`, selected, disabled, and the panel it controls), Tab Panel (`tabpanel`,
    named by its tab), Toolbar (`toolbar`, in its orientation, through its controller), List (`list`), List Item (`listitem`),
    Breadcrumb (`navigation`), Breadcrumb Item (`listitem`), Listbox Option (`option`, selected, disabled), Listbox (`listbox`,
    through its controller), Menu (`menu`, through its controller), Menu Item (`menuitem`, `menuitemcheckbox`,
    or `menuitemradio` by its `type`, checked, disabled, and its submenu, through its controller), Tree View (`tree`,
    through its controller), Tree Item (`treeitem`, selected, disabled, and expanded when it has items), Slider (`slider`, its values,
    orientation, read only, and value text, through its controller), Data Grid (`grid`, through its controller), Data Grid Row (`row`,
    selected), Data Grid Cell (by its `cell-type`).
18. **An element works alone.** A container coordinates its children by reacting to their state, and by giving them what is the container's
    (a property each child reads), not by doing their behavior for them.
    Used by: Accordion Item (it toggles itself), Accordion (it reacts to `expanded`, and gives `collapsible`), Radio (it checks itself),
    Radio Group (it reacts to `checked`, and gives `groupReadOnly` and `groupDisabled`), Tab (it selects itself),
    Tablist (it reacts to `selected`, and gives each tab its `panel` and each panel of its panels' element its `tab`),
    Breadcrumb (it gives its last item `current`, and its item puts `aria-current` on its own link), Listbox (it reacts to `selected`,
    and gives `active`), Select (as Listbox), Picker (as Listbox; it hides the options its filter leaves out, and shows them again),
    Menu Item (it checks itself, and opens its submenu), Menu (it reacts to `checked` for its radio groups, and gives `startColumns`),
    Tree Item (it expands and collapses itself, and puts its items in its `item` slot), Tree View (it keeps one item selected,
    and gives `nested`), Slider (it gives its labels `percent` and `orientation`), Data Grid (it gives its rows `selectable`).
19. **A container knows its children by their class**, not by their tag name, which a design system's prefix changes. A child that isn't
    defined yet is waited for with `whenDefined` of the container's registry.
    Used by: Accordion, Radio Group (both with AWC's `onDefined`), Tablist (its tabs, and the panels of its panels' element),
    Toolbar (its items by whether they take focus, again when one is defined), Breadcrumb, Listbox, Select, Picker, Menu, Tree View,
    Tree Item, Slider, Data Grid, Data Grid Row.

## ARIA references and ids

20. **A reference inside a shadow root uses a fixed id of that shadow root, named for its part**: `aria-controls="panel"` and
    `aria-labelledby="button"`. Ids don't leave the shadow root, so they can't collide, and nothing is generated.
    Used by: Accordion Item, Select (`aria-controls="listbox"`), Picker (`aria-controls="listbox"`), Calendar (`aria-labelledby="title"`).
21. **The host's `id` is the author's.** A component never sets or generates it.
    Used by: Accordion, Accordion Item, Tablist, Tab, Tab Panel, Menu, Menu Item, Tree View, Tree Item.
22. **A reference across shadow roots is ARIA element reflection** (`ariaDescribedByElements`), with the elements found by their ids where the
    host is. An id never crosses a shadow root as an id: it doesn't resolve there.
    Used by: Anchor (the author's `aria-describedby`, `aria-labelledby`, and the like, forwarded to its link), Radio Group (its `label` slot,
    as the `ariaLabelledByElements` of its `ElementInternals`), Text Field (an outside `<label for>`,
    as its input's `ariaLabelledByElements`), Text Area, Number Field, Search,
    Tooltip (it is added to its anchor's `ariaDescribedByElements`, after the author's), Tab and Tab Panel (each other,
    through their `ElementInternals`, which can't take an id at all), Toolbar (its `label` slot), Listbox (its active option,
    as the `ariaActiveDescendantElement` of its `ElementInternals`), Select (from its combobox to the active option,
    and an outside `<label for>`), Picker (from its input to the active option, and an outside `<label for>`).

## State

23. **What the author sets is a reflected attribute; what the component works out is a custom state.** `expanded`, `disabled`, `expand-mode`,
    and `type` are attributes. `:state(active)` is a state of `ElementInternals`. A component doesn't add classes or
    attributes to its host for its own state, except `tabindex`, which focus needs, and `popover` (when the author gave none), which the top
    layer needs.
    Used by: Accordion, Accordion Item, Button, Divider (`orientation`), Skeleton (`shape`, `shimmer`),
    Checkbox (`:state(checked)`, `:state(indeterminate)`), Switch (`:state(checked)`), Radio (`:state(checked)`), Dialog (`:state(open)`,
    `:state(modal)`), Tab (`selected`, `disabled`), Tablist (`orientation`, `panels`), Toolbar (`orientation`), List (`orientation`),
    Listbox Option (`:state(selected)`, `:state(active)`), Listbox (`multiple`, `readonly`), Select (`:state(open)`), Picker (`multiple`,
    `freeform`, `loading`, `:state(open)`), Menu Item (`type`, `checked`, `disabled`; `:state(expanded)`, `:state(start-columns-1)`,
    `:state(start-columns-2)`), Tree Item (`expanded`, `selected`, `disabled`; `:state(nested)`), Slider (`orientation`,
    `readonly`; `:state(dragging)`), Slider Label (`:state(vertical)`), Calendar (`month`, `year`, `multiple`, `readonly`),
    Data Grid (`selection-mode`), Data Grid Row (`row-type`, `selected`), Data Grid Cell (`cell-type`).
24. **An attribute is the default of a state that the user changes**, as on a native element: the `checked` attribute is `defaultChecked`,
    `checked` is the state now, and a reset of the form goes back to the default.
    Used by: Checkbox, Switch, Radio, Text Field (the `value` attribute is `defaultValue`), Text Area, Number Field, Search,
    Listbox Option (the `selected` attribute is `defaultSelected`), Slider (the `value` attribute is `defaultValue`),
    Calendar (the `value` attribute is `defaultValue`).
25. **The platform's state where there is one.** A form control is `:disabled` from its `disabled` attribute or a disabled fieldset. Content
    that isn't shown has the `hidden` attribute, so it is hidden without the styles and from assistive technology.
    Used by: Button (`:disabled`), Accordion Item (the panel and the icons),
    Checkbox (`:disabled`; `hidden` on its indicators and an empty label), Switch (`:disabled`; `hidden` on an empty label),
    Radio (`:disabled`; `hidden` on its indicator and an empty label), Text Field (`:disabled`; the input's own `readonly`, `required`,
    and validity), Text Area, Number Field (also its range and step), Search (and `hidden` on its clear button without a value),
    Dialog (the `<dialog>`'s top layer, `::backdrop`, and inert page), Tablist (`hidden` on the panels it doesn't show),
    Breadcrumb Item (`hidden` on its separator when it is the current page), Picker (`hidden` on the options its filter leaves out,
    and on the empty list of values; on its status's messages), Tree Item (`hidden` on its group while it is collapsed,
    and on its button without items), Slider (`:disabled`), Slider Label (`hidden` on its mark).
26. **What is only decoration or a placeholder is hidden from assistive technology**: `aria-hidden` on an element, `alt=""` on an image.
    Used by: Accordion Item (its icons), Skeleton (itself, and its pattern image), Number Field (its step buttons, which the arrow keys do),
    Search (its clear button, which Escape does), Breadcrumb Item (its separator), Picker (the remove buttons of its values,
    which Backspace does), Menu Item (its indicator, which `aria-checked` says, and its submenu icon), Tree Item (its button,
    which Right and Left do).
27. **Disabled isn't focusable.** A control's disabled is the platform's; an element that isn't a control disables its native element.
    A group of controls is a form control without a value, so it is `:disabled` from its own `disabled` or a fieldset around it, and it gives
    its controls that state (`groupDisabled`), which they show as `:state(disabled)`: their own `disabled` stays the author's.
    The exception is an item of a composite where the ARIA practices ask that a disabled one stays focusable, so the user finds it
    ([Focusability of disabled controls](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols)):
    a menu item, a tree item, a tab, a listbox option. The arrows reach it, it has `aria-disabled`, and it can't be activated. The cells of
    a grid are reached by their position (a day, a week), so a disabled day of a calendar is reached too, and isn't selected. Nowhere else,
    a standalone control included: why a control is disabled is said in the interface, not in a tooltip on it.
    Used by: Button, Accordion Item, Checkbox, Switch, Radio, Radio Group (its `disabled` or a fieldset), Text Field (its input,
    from `formDisabledCallback`), Text Area, Number Field, Search, Tab (focusable, as the exception), Listbox, Listbox Option (focusable,
    as the exception), Select (its combobox leaves the tab order), Picker (its input), Menu Item (focusable, as the exception),
    Tree Item (focusable, as the exception), Slider, Calendar (its disabled days, in its grid).
28. **A control can be read only** (`readonly`): it takes focus, the user doesn't change it, it has `aria-readonly` and `:state(readonly)`,
    and it isn't validated, as a read only native input isn't. A group that is read only makes its controls read only.
    Used by: Checkbox, Switch, Radio Group (and its radios, through `groupReadOnly`), Text Field (natively), Text Area,
    Number Field (no stepping), Search (no clearing), Listbox (the keys move, without selecting), Select (it opens, without selecting),
    Picker (its input, natively), Slider, Calendar (the keys move, without selecting).
29. **A value outside its range is shown and reported at the nearest end**, and the property keeps the author's value: a component doesn't
    rewrite what the author set.
    Used by: Progress, Progress Ring.

## Keyboard and focus

30. **The keys of the ARIA pattern, with the timing of the native element** where there is one: a button clicks on Enter when it is pressed and
    on Space when it is released, and not if the focus left in between.
    Used by: Accordion (Up, Down, Home, End), Button, Checkbox (Space when it is released), Switch (the same),
    Radio (Space checks it when it is released), Radio Group (all four arrows, wrapping, Left and Right swapped right to left),
    Number Field (the native input's arrows), Tablist (the arrows of its orientation, wrapping, Home, End),
    Toolbar (the arrows of its orientation, wrapping, Home, End), Listbox (Up, Down, Home, End, typing; Space, Shift,
    and Control with A in multiple selection), Select (the select-only combobox's), Picker (the combobox's, with the input's own Home, End,
    and Space), Menu (Up, Down, wrapping, Home, End), Menu Item (Enter, Space when it is released, Right and Left for its submenu),
    Tree View (Up and Down between the items shown, without wrapping, Home, End, Right, Left, Enter), Slider (the arrows by a step,
    swapped right to left, Page Up and Page Down, Home, End), Calendar (the date picker's grid: the arrows, Home, End, Page Up and Page Down,
    with Shift), Data Grid (the arrows, Home and End, with Control, Page Up and Page Down, Control with A, Enter, F2, Escape).
31. **A handler handles its own element's keys only.** It checks the event's target, so a key in slotted content isn't taken; it ignores an
    event whose default was already prevented; and it prevents the default of the keys it handles. A key of a text that the user edits isn't
    taken: an input in a toolbar keeps its caret. A tooltip's Escape is the exception: it hides it wherever the focus is while it is shown,
    as WCAG 1.4.13 asks.
    Used by: Accordion, Button, Checkbox, Switch, Radio, Radio Group (a key of a radio, not of its content), Tablist (a key of a tab),
    Toolbar (a key of an item, not of a text input), Listbox, Select (its combobox's), Picker (its input's), Menu Item (its own,
    and Left from its submenu), Tree View (a key of an item), Slider, Data Grid (a key of a cell; Escape of its content).
32. **A focusable host takes focus itself, and keeps the author's `tabindex`.** An element that wraps a native control (a link, a form
    control) delegates its focus to it (`delegatesFocus`), so a label of it, a click on it, and `focus()` reach the control, and the host's
    `tabindex` is the control's: `-1` takes it out of the tab order, which a composite's roving focus needs. Another element whose focusable
    part is in its shadow root implements `focus()` to focus it.
    Used by: Button (the host), Accordion Item (its button, by `focus()`), Anchor (`delegatesFocus`, to its link), Checkbox (the host),
    Switch (the host), Radio (the host), Text Field (`delegatesFocus`, to its input), Text Area, Number Field, Search, Tab (the host),
    Breadcrumb Item (its link, as the Anchor), Listbox (the host), Select (`delegatesFocus`, to its combobox), Picker (`delegatesFocus`,
    to its input), Menu Item (the host), Tree Item (the host), Slider (the host), Calendar (`delegatesFocus`, to its first button).
33. **A composite has one item in the tab order**, the active one, and the arrow keys move the focus between its items. The composite owns
    their `tabindex`. An item that gets the focus by a click becomes the active one. A list whose items the arrows don't move between isn't a
    composite: the content of its items is in the tab order.
    Used by: Radio Group (the checked radio, with the `RovingFocusController`), Tablist (the selected tab), Toolbar (the first,
    or the last focused); List (static: none), Menu (its first item has the focus when it opens, and the focus goes back to what opened it),
    Tree View (the selected item, the first, or the last focused), Calendar (the selected day, today, or the first of the month),
    Data Grid (a cell, and the controls in its cells out of it).

## Events

34. **Events are the native ones, or named and shaped like them.** They bubble, are composed only where the native one is (`input`), are for
    what the user did, and their target is the element that changed, without an id in the detail.
    Used by: Accordion Item (`change`), Button (`click`), Checkbox (`input`, `change`), Switch (the same), Radio (`input`, `change`,
    only when it becomes checked), Radio Group (none of its own: its radios' bubble through it),
    Text Field (the input's `input`; `change` dispatched again from the host, since the input's isn't composed), Text Area,
    Number Field (and `input` and `change` from its step buttons, as the user's), Search (and from its clear button, as the user's),
    Dialog (the `<dialog>`'s `cancel`, cancelable, and `close`, dispatched again from the host), Button and its targets (`command`),
    Tab (`change`, when the user selects it, which bubbles through its tabs), Listbox (`input` and `change`, for the user's changes),
    Select (`input` and `change`, for the user's selection), Picker (`filter`, cancelable,
    shaped as a native event; the input's `input`; `input` and `change` for the user's values), Menu Item (`click` when it is activated,
    by Enter and Space too; `change` when the user checks it),
    Tree Item (`change` when the user selects it; `toggle` when the user expands or collapses it, as a `<details>`'),
    Slider (`input` and `change`, as a native range's: `change` when a drag ends), Calendar (`input` and `change`, for the user's selection),
    Data Grid Row (`change`, when the user selects it).
35. **A cancelled event cancels the default behavior.** A click whose default was prevented before it reached the button doesn't submit or
    reset.
    Used by: Button, Checkbox, Switch, Radio, Dialog (a cancelled `cancel` keeps it open), Picker (a cancelled `filter` doesn't filter),
    Menu (a cancelled click on an item doesn't close it).

## Properties

36. **Property names are camelCase and the native element's** where there is one (`formAction`, `formNoValidate`); attribute names are HTML's
    (`formaction`, `heading-level`). A name of our own is semantic: `readOnly` is the state of refusing edits, and it still fits after a
    redesign. In contrast, avoid an anatomic name such as `greyed`, which is tied to one look.
    Used by: Accordion (`expandMode`), Accordion Item (`headingLevel`), Anchor (`referrerPolicy`), Button, Checkbox (`defaultChecked`,
    `indeterminate`), Text Field (`maxLength`, `minLength`), Number Field (`stepUp()`, `stepDown()`), Dialog (`showModal()`, `returnValue`,
    `closedBy`), Listbox (`selectedOptions`), Listbox Option (`defaultSelected`, `text`), Slider (`defaultValue`, `valueAsNumber`,
    `stepUp()`, `stepDown()`).
37. **A reference to another element is an element property**, as a native one is (`commandForElement`), with an attribute of its id for
    HTML, found where the element is.
    Used by: Button (`commandForElement`), Tooltip (`anchorElement`), Tablist (`panelsElement`, with `panels`).
38. **Defaults are explicit values**, and the contract says where one differs from the native element's: `type` is `button`, unlike a native
    button's `submit`.
    Used by: Accordion (`multi`), Accordion Item (heading level 2, `collapsible`), Button (`type`), Divider (`horizontal`),
    Progress and Progress Ring (`min` 0, `max` 100), Skeleton (`rect`), Checkbox (`value` is `on`), Switch (`value` is `on`),
    Radio (`value` is `on`), Radio Group (`horizontal`), Text Field (`type` is `text`), Text Area (`resize` is `none`),
    Dialog (`closedby` is `closerequest`), Tooltip (`above`, a delay of 300), Tablist (`horizontal`), Toolbar (`horizontal`),
    List (`vertical`, as a list is), Select (the first option that isn't disabled is selected, as in a native select), Menu Item (`item`),
    Slider (`min` 0, `max` 100, `step` 1, and the middle of the range, as a native range's), Data Grid (`none`),
    Data Grid Row and Data Grid Cell (`default`).
39. **A number attribute with a default is the default when it is removed**, or isn't a number, as a native element's is (`max` of a
    `<progress>`).
    Used by: Progress, Progress Ring (`min`, `max`), Slider (`min`, `max`, `step`).
40. **An enumeration is a constant object and a union type of the same name**, `ValuesOf<typeof X>`, and not an `enum`, which isn't erasable
    syntax and whose string values aren't assignable from an attribute's. The components packages use the components foundation's `ValuesOf`.
    Used by: `AccordionExpandMode`, `ButtonType`, `SkeletonShape`, `MenuItemType`, `DataGridSelectionMode`, `DataGridRowType`,
    `DataGridCellType`.
41. **An enumeration that more than one component has is the components foundation's**, in `utilities`.
    Used by: `Orientation` (Divider, Radio Group, Tablist, Toolbar, List, Slider).

## Parts and styles

42. **The parts are in the contract**, so every framework's template has the same ones and the styles target the same names. A part id and a
    slot id are semantic. `stepUp` is the capability of stepping the value up, and a text field's `start` and `end` are the content before and
    after the value; they still fit after a redesign. In contrast, avoid anatomic names such as `upButton`, `left`, and `startIcon`, which are
    tied to one design or one kind of content.
    Used by: `AccordionItemParts`, `AnchorParts`, `AvatarParts`, `BadgeParts`, `ButtonParts`, `ProgressParts`, `ProgressRingParts`,
    `SkeletonParts`, `CheckboxParts`, `SwitchParts`, `RadioParts`, `RadioGroupParts`, `TextFieldParts`, `TextAreaParts`, `NumberFieldParts`,
    `SearchParts`, `DialogParts`, `TabParts`, `ToolbarParts`, `BreadcrumbParts`, `BreadcrumbItemParts`, `ListboxParts`, `ListboxOptionParts`,
    `SelectParts`, `PickerParts`, `MenuItemParts`, `TreeItemParts`, `SliderParts`, `SliderLabelParts`, `CalendarParts`, `DataGridParts`.
43. **The host is the box, and a `content` part wraps the default slot between `start` and `end`.** Where a native element is the box, the
    `content` part is in it.
    Used by: Badge, Button; Anchor (its link is the box), Tab, Breadcrumb Item (as the Anchor), Listbox Option.
44. **A template's own styles are what makes it work**: the layout of its slots, content that is hidden, a heading that is clickable all over.
    The appearance is Adaptive UI's.
    Used by: all.
45. **Interactive states are selected as the element has them**: `:disabled` and `:state(disabled)` for a control, and
    `:is(:active, :state(active))` for a press by the keyboard. A control that is its host uses Adaptive UI's `Interactivity.control`.
    Used by: Button, Checkbox, Switch, Radio, Text Field, Text Area, Number Field, Search (the control's `:disabled` and
    `:state(disabled)`, with `:state(disabled)` for a radio its group disables), Radio Group (`:disabled`, for its label), Select, Picker,
    Menu Item (`:state(disabled)`, since it stays focusable), Slider.
46. **A number that the styles show is a custom property of the part**, so the styles decide how it is shown.
    Used by: Progress, Progress Ring (`--percent-complete`), Slider (`--slider-position`, placed with logical properties),
    Slider Label (`--slider-label-position`), Data Grid (`--data-grid-template-columns`, which its rows inherit).

## Forms

47. **What a custom element lacks in a form is done with the platform's own parts**: a hidden native submit button for the time of
    `requestSubmit`, which takes only a native submitter, and `form.reset()`.
    Used by: Button, Checkbox (its form value, reset, and `required` with the browser's own message), Switch (the same),
    Radio (its form value and reset), Radio Group (`required`, as the validity of the group, a form control without a value,
    shown at its first radio), Text Field (the input's value and validity, and Enter clicking the form's first submit button,
    as native implicit submission), Text Area (its value and validity, without implicit submission), Number Field (the same),
    Search (the same), Listbox (its values as `FormData` under its name, `required` with the browser's message for a select),
    Select (`required` missing a value for an empty value, with the browser's message),
    Picker (its values as `FormData` in multiple selection, `required` with the browser's message), Slider (its value, and reset),
    Calendar (its dates, as `FormData` with `multiple`).
48. **A form control has what a native one has**: its form and labels, and the validity API (`validity`, `validationMessage`, `willValidate`,
    `checkValidity()`, `reportValidity()`), from its `ElementInternals` (`FormControlElement`).
    Used by: Checkbox, Switch, Radio (through AWC's `BaseFormControl`), Radio Group, Text Field, Text Area, Number Field, Search, Listbox,
    Select, Picker, Slider, Calendar.

