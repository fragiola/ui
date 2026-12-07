<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ColumnHeaderSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ColumnHeader — a weekday's or a day's header; its text is the app's (`useDayHeader`).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarColumnHeader",
    props: {
        date: { type: String, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ColumnHeaderSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.ColumnHeader,
                {
                    "data-slot": "event-calendar-column-header",
                    date: props.date,
                    class: cn(schedule.columnHeader(), props.class),
                },
                slots,
            );
    },
});
</script>
