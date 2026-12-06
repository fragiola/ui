import { YearRangeCalendar as YearRangeCalendarPrimitive } from "@fragiola/primitives-vue/year-range-calendar";
import { defineComponent, h, type SlotsType } from "vue";
import { monthCalendarParts } from "#/ui/month-calendar";
import Root from "./year-range-calendar-root.vue";

// YearRangeCalendar — a range of years, in Vue (React's:
// ui/year-range-calendar.tsx): the first choice starts it, the second ends
// it; the years between preview it. The ends are `checked`, the years
// between the Calendar's band. Its parts are the MonthCalendar's
// (`monthCalendarParts.create`), named `year-range-calendar-*`; only the
// Root is its own.
const parts = monthCalendarParts.create(
    YearRangeCalendarPrimitive,
    "year-range-calendar",
    {
        prev: "Previous years",
        next: "Next years",
    },
);

/** The whole calendar from its Root's attributes: its page. */
const TemplateSimple = defineComponent({
    name: "YearRangeCalendarTemplateSimple",
    slots: Object as SlotsType<{ default?: () => unknown }>,
    setup(_, { slots }) {
        return () =>
            h(Root, null, {
                default: () => [h(parts.Page), slots.default?.()],
            });
    },
});

const { Page: _page, ...ownParts } = parts;

export const YearRangeCalendar = {
    Root,
    ...ownParts,
    Template: { Simple: TemplateSimple },
};
