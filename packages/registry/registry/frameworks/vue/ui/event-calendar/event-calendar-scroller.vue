<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ScrollerSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Scroller — what scrolls the slots (the engine autoscrolls it during a gesture).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarScroller",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ScrollerSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Scroller,
                {
                    "data-slot": "event-calendar-scroller",
                    class: cn(schedule.scroller(), props.class),
                },
                slots,
            );
    },
});
</script>
