<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type SlotSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Slot — a day's cell at a time: a cell of the roving focus, where a press selects
// from. A component, as the package's: a slot row rendered again for a day
// whose events changed skips the others (their props are the same).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarSlot",
    props: {
        date: { type: String, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<SlotSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Slot,
                {
                    "data-slot": "event-calendar-slot",
                    date: props.date,
                    class: cn(schedule.slot(), props.class),
                },
                slots,
            );
    },
});
</script>
