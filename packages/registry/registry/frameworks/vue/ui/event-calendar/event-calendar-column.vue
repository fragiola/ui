<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ColumnSlots,
    type TimeGridColumn,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Column — a day's column: its ColumnEvents, and the features' NowIndicator,
// BusinessHours, Selection and DragPreview.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarColumn",
    props: {
        column: { type: Object as PropType<TimeGridColumn>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ColumnSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Column,
                {
                    "data-slot": "event-calendar-column",
                    column: props.column,
                    class: cn(schedule.column(), props.class),
                },
                slots,
            );
    },
});
</script>
