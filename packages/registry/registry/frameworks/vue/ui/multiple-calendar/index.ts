import { MultipleCalendar as MultipleCalendarPrimitive } from "@fragiola/primitives-vue/multiple-calendar";
import { defineComponent, h, type SlotsType } from "vue";
import { calendarParts } from "#/ui/calendar";
import Root from "./multiple-calendar-root.vue";

// MultipleCalendar — several dates, in Vue (React's: ui/multiple-calendar.tsx):
// a press, Enter or Space toggles a date; `max-selected` caps how many;
// `name` submits one hidden input per date. Its parts are the Calendar's
// (`calendarParts.create`), named `multiple-calendar-*`; only the Root is
// its own. Each chosen date is `checked` on its own: two chosen neighbours
// are two boxes, not a range.
const parts = calendarParts.create(
    MultipleCalendarPrimitive,
    "multiple-calendar",
);

/** The whole calendar from its Root's attributes: every visible month. */
const TemplateSimple = defineComponent({
    name: "MultipleCalendarTemplateSimple",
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

export const MultipleCalendar = {
    Root,
    ...ownParts,
    Template: { Simple: TemplateSimple },
};
