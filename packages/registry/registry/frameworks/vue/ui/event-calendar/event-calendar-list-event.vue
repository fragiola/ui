<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ListEventSlots,
    type ListItem,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ListEvent — an event of a list day: the chip as a row, a tab stop of its own.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarListEvent",
    props: {
        item: { type: Object as PropType<ListItem>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ListEventSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.ListEvent,
                {
                    "data-slot": "event-calendar-list-event",
                    item: props.item,
                    class: cn(schedule.listEvent(), props.class),
                },
                slots,
            );
    },
});
</script>
