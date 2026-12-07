<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type DayGridSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// DayGrid — a month's grid (`role="grid"`): name it with `aria-label`. Its
// ColumnHeaders, then its Weeks.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarDayGrid",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<DayGridSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.DayGrid,
                {
                    "data-slot": "event-calendar-day-grid",
                    class: cn(schedule.dayGrid(), props.class),
                },
                slots,
            );
    },
});
</script>
