import { RangeCalendar as RangeCalendarPrimitive } from "@fragiola/primitives-vue/range-calendar";
import { defineComponent, h, type SlotsType } from "vue";
import { calendarParts } from "#/ui/calendar";
import Root from "./range-calendar-root.vue";

// RangeCalendar — a range of dates, in Vue (React's: ui/range-calendar.tsx):
// the first choice starts it, the second ends it (swapped when it comes
// first), and the dates between preview the range under the pointer or the
// focus. Escape cancels a started range before an enclosing layer closes.
// Its parts are the Calendar's (`calendarParts.create`), named
// `range-calendar-*`; only the Root is its own. The start and the end are
// `checked`, the dates between one `soft` band joined to them.
const parts = calendarParts.create(RangeCalendarPrimitive, "range-calendar");

/** The whole calendar from its Root's attributes: every visible month. */
const TemplateSimple = defineComponent({
    name: "RangeCalendarTemplateSimple",
    props: { visibleMonths: { type: Number, default: undefined } },
    slots: Object as SlotsType<{ default?: () => unknown }>,
    setup(props, { slots }) {
        return () =>
            h(
                Root,
                { visibleMonths: props.visibleMonths },
                {
                    default: () => [
                        h(parts.Pages, { count: props.visibleMonths }),
                        slots.default?.(),
                    ],
                },
            );
    },
});

const { Pages: _pages, ...ownParts } = parts;

export const RangeCalendar = {
    Root,
    ...ownParts,
    Template: { Simple: TemplateSimple },
};
