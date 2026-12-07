<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type RowSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// Row — a task's row: its Cells, then its TimelineCell.
export default defineComponent({
    name: "GanttRow",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<RowSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-row",
                    ...attrs,
                    primitive: GanttPrimitive.Row,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.row(), props.class),
                },
                slots,
            );
    },
});
</script>
