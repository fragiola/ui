<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ColumnHeadersSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ColumnHeaders — the header row: its default slot (`{ date }`) renders a ColumnHeader per
// weekday (a month) or per day (a time grid).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarColumnHeaders",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ColumnHeadersSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.ColumnHeaders,
                {
                    "data-slot": "event-calendar-column-headers",
                    class: cn(schedule.columnHeaders(), props.class),
                },
                slots,
            );
    },
});
</script>
