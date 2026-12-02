import { type CssSelectorsFor, Interactivity } from "@adaptive-web/adaptive-ui";
import { labelledConditionSelectors } from "../../base/labelled/labelled.selectors.js";
import { textInputConditionSelectors } from "../../base/text-input/text-input.selectors.js";
import { calendarDocumentation } from "./calendar.documentation.js";

/**
 * Web platform selectors and style hooks for {@link calendarDocumentation}.
 *
 * @public
 */
export const calendarSelectors = {
    conditionSelectors: {
        ...labelledConditionSelectors,
        disabled: textInputConditionSelectors.disabled,
        readOnly: textInputConditionSelectors.readOnly,
        multiple: "[multiple]",
    },
    partSelectors: {
        label: ".label",
        header: ".header",
        previousMonth: ".previous-month",
        title: ".title",
        nextMonth: ".next-month",
        days: ".days",
        weekDays: ".week-days",
        weekDay: ".week-day",
        week: ".week",
        day: ".day",
        date: ".date",
    },
    interactivity: Interactivity.never,
} satisfies CssSelectorsFor<typeof calendarDocumentation>;
