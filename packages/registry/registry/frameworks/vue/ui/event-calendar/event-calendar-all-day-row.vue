<script lang="ts">
import {
    type AllDayRowSlots,
    Calendar as CalendarPrimitive,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// AllDayRow — the all-day row: an AllDayLabel, then Days of Days with their DayEvents.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarAllDayRow",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<AllDayRowSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.AllDayRow,
                {
                    "data-slot": "event-calendar-all-day-row",
                    class: cn(schedule.allDayRow(), props.class),
                },
                slots,
            );
    },
});
</script>
