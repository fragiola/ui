<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type ScaleCell as ScaleCellLayout,
    type ScaleCellSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// ScaleCell — a cell of a scale row, over its span of the axis; its label is
// the app's (`cell.parts`, the `Intl` parts).
export default defineComponent({
    name: "GanttScaleCell",
    inheritAttrs: false,
    props: {
        cell: { type: Object as PropType<ScaleCellLayout>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ScaleCellSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-scale-cell",
                    ...attrs,
                    primitive: GanttPrimitive.ScaleCell,
                    tag: "div",
                    as: props.as,
                    cell: props.cell,
                    classes: withClass(timeline.scaleCell(), props.class),
                },
                slots,
            );
    },
});
</script>
