<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type TimeGridSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// TimeGrid — a time grid (`role="grid"`): name it with `aria-label`. Its
// ColumnHeaders, its AllDayRow, then a Scroller holding a Body with the
// SlotRows and the Columns.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarTimeGrid",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<TimeGridSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.TimeGrid,
                {
                    "data-slot": "event-calendar-time-grid",
                    class: cn(schedule.timeGrid(), props.class),
                },
                slots,
            );
    },
});
</script>
