<script lang="ts">
import {
    BusinessHours as BusinessHoursPrimitive,
    type BusinessHoursSlots,
} from "@fragiola/calendar-vue/constraints";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// BusinessHours — a day's business hours: the opening and the closing time as
// dashed `line` rules across the column.
export default defineComponent({
    name: "EventCalendarBusinessHours",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<BusinessHoursSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                BusinessHoursPrimitive,
                {
                    "data-slot": "event-calendar-business-hours",
                    class: withClass(schedule.businessHours(), props.class),
                },
                slots,
            );
    },
});
</script>
