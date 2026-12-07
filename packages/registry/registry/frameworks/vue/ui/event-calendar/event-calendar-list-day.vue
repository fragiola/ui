<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ListDay,
    type ListDaySlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ListDay — a list day: its default slot (`{ item }`) renders a ListEvent per event.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarListDay",
    props: {
        day: { type: Object as PropType<ListDay>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ListDaySlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.ListDay,
                {
                    "data-slot": "event-calendar-list-day",
                    day: props.day,
                    class: cn(schedule.listDay(), props.class),
                },
                slots,
            );
    },
});
</script>
