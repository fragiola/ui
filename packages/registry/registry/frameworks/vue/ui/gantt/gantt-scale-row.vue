<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type ScaleRowSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// ScaleRow — a scale row: its default slot (`v-slot="{ cell }"`) renders a
// ScaleCell per visible cell. The list's header goes in the `#start` slot,
// before the cells (React's `render` around `props.children`): a ListHeader
// per column in the top row, a ListSpacer in the others (./layout.ts).
export default defineComponent({
    name: "GanttScaleRow",
    inheritAttrs: false,
    props: {
        index: { type: Number as PropType<number>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ScaleRowSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-scale-row",
                    ...attrs,
                    primitive: GanttPrimitive.ScaleRow,
                    tag: "div",
                    as: props.as,
                    index: props.index,
                    classes: withClass(timeline.scaleRow(), props.class),
                },
                slots,
            );
    },
});
</script>
