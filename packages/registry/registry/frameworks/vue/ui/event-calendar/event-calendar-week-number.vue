<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type WeekNumberSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// WeekNumber — a row's week number, in the inset before its days.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarWeekNumber",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<WeekNumberSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.WeekNumber,
                {
                    "data-slot": "event-calendar-week-number",
                    class: cn(schedule.weekNumber(), props.class),
                },
                slots,
            );
    },
});
</script>
