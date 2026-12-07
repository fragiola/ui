<script lang="ts">
import {
    NowIndicator as NowIndicatorPrimitive,
    type NowIndicatorSlots,
} from "@fragiola/calendar-vue/now-indicator";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// NowIndicator — the current time: `palette-danger`'s line across today's
// column, a dot at its inline start, over the events; the engine's clock
// moves it.
export default defineComponent({
    name: "EventCalendarNowIndicator",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<NowIndicatorSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                NowIndicatorPrimitive,
                {
                    "data-slot": "event-calendar-now-indicator",
                    class: withClass(schedule.nowIndicator(), props.class),
                },
                slots,
            );
    },
});
</script>
