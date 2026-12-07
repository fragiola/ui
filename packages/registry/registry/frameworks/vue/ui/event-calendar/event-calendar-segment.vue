<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type Segment,
    type SegmentSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Segment — an event in a day grid: a soft chip in the palette the app gives it. Its
// content (an EventTitle) is the app's; a palette per event goes on the
// element of its `#render` slot, from the slot's `state.calendarId`.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarSegment",
    props: {
        segment: { type: Object as PropType<Segment>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<SegmentSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Segment,
                {
                    "data-slot": "event-calendar-segment",
                    segment: props.segment,
                    class: cn(schedule.segment(), props.class),
                },
                slots,
            );
    },
});
</script>
