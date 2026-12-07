<script lang="ts">
import {
    type AsProp,
    type CellSlots,
    Gantt as GanttPrimitive,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// TimelineCell — the row's timeline cell (as wide as the time axis, the
// package's): put the Bar inside (and a Baseline). Name it (`aria-label`,
// the task's name).
export default defineComponent({
    name: "GanttTimelineCell",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<CellSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-timeline-cell",
                    ...attrs,
                    primitive: GanttPrimitive.TimelineCell,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.timelineCell(), props.class),
                },
                slots,
            );
    },
});
</script>
