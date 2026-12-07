<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type DayEventsSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// DayEvents — a day's events: its default slot (`{ segment }`) renders a Segment per
// event that starts in it.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarDayEvents",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<DayEventsSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.DayEvents,
                {
                    "data-slot": "event-calendar-day-events",
                    class: cn(schedule.dayEvents(), props.class),
                },
                slots,
            );
    },
});
</script>
