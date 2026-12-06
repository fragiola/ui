import { MonthRangeCalendar as MonthRangeCalendarPrimitive } from "@fragiola/primitives-vue/month-range-calendar";
import { defineComponent, h, type SlotsType } from "vue";
import { monthCalendarParts } from "#/ui/month-calendar";
import Root from "./month-range-calendar-root.vue";

// MonthRangeCalendar — a range of months, in Vue (React's:
// ui/month-range-calendar.tsx): the first choice starts it, the second ends
// it; the months between preview it. The ends are `checked`, the months
// between the Calendar's band. Its parts are the MonthCalendar's
// (`monthCalendarParts.create`), named `month-range-calendar-*`; only the
// Root is its own.
const parts = monthCalendarParts.create(
    MonthRangeCalendarPrimitive,
    "month-range-calendar",
    {
        prev: "Previous year",
        next: "Next year",
    },
);

/** The whole calendar from its Root's attributes: its page. */
const TemplateSimple = defineComponent({
    name: "MonthRangeCalendarTemplateSimple",
    slots: Object as SlotsType<{ default?: () => unknown }>,
    setup(_, { slots }) {
        return () =>
            h(Root, null, {
                default: () => [h(parts.Page), slots.default?.()],
            });
    },
});

const { Page: _page, ...ownParts } = parts;

export const MonthRangeCalendar = {
    Root,
    ...ownParts,
    Template: { Simple: TemplateSimple },
};
