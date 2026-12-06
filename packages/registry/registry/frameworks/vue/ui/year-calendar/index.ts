import { YearCalendar as YearCalendarPrimitive } from "@fragiola/primitives-vue/year-calendar";
import { defineComponent, h, type SlotsType } from "vue";
import { monthCalendarParts } from "#/ui/month-calendar";
import Root from "./year-calendar-root.vue";

// YearCalendar — one year in a page of 12, in Vue (React's:
// ui/year-calendar.tsx): a page starts at a multiple of 12, so paging never
// shifts the rows; the arrows move by a year, Up and Down by a row, Page Up
// and Down by a page. Its parts are the MonthCalendar's
// (`monthCalendarParts.create`), named `year-calendar-*`; only the Root is
// its own.
const parts = monthCalendarParts.create(
    YearCalendarPrimitive,
    "year-calendar",
    {
        prev: "Previous years",
        next: "Next years",
    },
);

/** The whole calendar from its Root's attributes: its page. */
const TemplateSimple = defineComponent({
    name: "YearCalendarTemplateSimple",
    slots: Object as SlotsType<{ default?: () => unknown }>,
    setup(_, { slots }) {
        return () =>
            h(Root, null, {
                default: () => [h(parts.Page), slots.default?.()],
            });
    },
});

const { Page: _page, ...ownParts } = parts;

export const YearCalendar = {
    Root,
    ...ownParts,
    Template: { Simple: TemplateSimple },
};
