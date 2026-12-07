<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type SlotLabelSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// SlotLabel — a slot row's label, in the axis: its time is the app's (`useSlotLabel`).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarSlotLabel",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<SlotLabelSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.SlotLabel,
                {
                    "data-slot": "event-calendar-slot-label",
                    class: cn(schedule.slotLabel(), props.class),
                },
                slots,
            );
    },
});
</script>
