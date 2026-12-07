<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type DayCell,
    type DaySlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Day — a day of a month or of the all-day row: a cell of the roving focus. Put
// a DayHeader (its DayNumber, its More) and its DayEvents inside.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarDay",
    props: {
        day: { type: Object as PropType<DayCell>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<DaySlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Day,
                {
                    "data-slot": "event-calendar-day",
                    day: props.day,
                    class: cn(schedule.day(), props.class),
                },
                slots,
            );
    },
});
</script>
