<script lang="ts">
import {
    ResizeHandle as ResizeHandlePrimitive,
    type ResizeHandleSlots,
} from "@fragiola/gantt-vue/drag";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// ResizeHandle — resizes its bar from `edge` (`start` or `end`), inside a
// Bar: a strip on that edge, the cursor its axis, a short grip while the bar
// is hovered. A summary's and a milestone's bar hide it. Hidden from
// assistive technology: the keyboard resizes a grabbed bar with Shift and
// the arrows.
export default defineComponent({
    name: "GanttResizeHandle",
    inheritAttrs: false,
    props: {
        edge: { type: String as PropType<"start" | "end">, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ResizeHandleSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-resize-handle",
                    ...attrs,
                    primitive: ResizeHandlePrimitive,
                    tag: "div",
                    as: props.as,
                    edge: props.edge,
                    classes: withClass(timeline.resizeHandle(), props.class),
                },
                slots,
            );
    },
});
</script>
