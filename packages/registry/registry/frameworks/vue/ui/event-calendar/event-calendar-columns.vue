<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type ColumnsSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Columns — the columns' layer over the slot rows: its default slot (`{ column }`)
// renders a Column per day.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarColumns",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ColumnsSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Columns,
                {
                    "data-slot": "event-calendar-columns",
                    class: cn(schedule.columns(), props.class),
                },
                slots,
            );
    },
});
</script>
