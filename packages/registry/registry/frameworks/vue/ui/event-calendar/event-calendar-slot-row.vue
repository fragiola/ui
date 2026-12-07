<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type SlotRowSlots,
    type TimeSlot,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// SlotRow — a row of slots: its SlotLabel, then Slots.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarSlotRow",
    props: {
        slot: { type: Object as PropType<TimeSlot>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<SlotRowSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.SlotRow,
                {
                    "data-slot": "event-calendar-slot-row",
                    slot: props.slot,
                    class: cn(schedule.slotRow(), props.class),
                },
                slots,
            );
    },
});
</script>
