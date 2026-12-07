<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type DayGridWeek,
    type WeekSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Week — a month's row: a Day per day (its Days, or the `#day` slot), after a
// WeekNumber if the app renders one (give the Root `week-number-column`).
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarWeek",
    props: {
        week: { type: Object as PropType<DayGridWeek>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<WeekSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.Week,
                {
                    "data-slot": "event-calendar-week",
                    week: props.week,
                    class: cn(schedule.week(), props.class),
                },
                slots,
            );
    },
});
</script>
