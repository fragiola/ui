<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ColumnEventsSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ColumnEvents — a day's timed events: its default slot (`{ segment }`) renders a
// TimeEvent per event.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarColumnEvents",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ColumnEventsSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.ColumnEvents,
                {
                    "data-slot": "event-calendar-column-events",
                    class: cn(schedule.columnEvents(), props.class),
                },
                slots,
            );
    },
});
</script>
