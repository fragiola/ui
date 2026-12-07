<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type TimeEventSlots,
    type TimeSegment,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// TimeEvent — a timed event in its column: a soft chip in the palette the app gives it.
// Its content (an EventTitle, an EventTime) is the app's; a palette per
// event goes on the element of its `#render` slot.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarTimeEvent",
    props: {
        segment: { type: Object as PropType<TimeSegment>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<TimeEventSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.TimeEvent,
                {
                    "data-slot": "event-calendar-time-event",
                    segment: props.segment,
                    class: cn(schedule.timeEvent(), props.class),
                },
                slots,
            );
    },
});
</script>
