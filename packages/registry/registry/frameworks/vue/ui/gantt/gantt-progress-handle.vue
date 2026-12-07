<script lang="ts">
import {
    ProgressHandle as ProgressHandlePrimitive,
    type ProgressHandleSlots,
} from "@fragiola/gantt-vue/drag";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// ProgressHandle — sets its bar's progress: put it inside the Progress, so
// it sits at the progress's end — a knob below the bar, shown while the bar
// is hovered.
export default defineComponent({
    name: "GanttProgressHandle",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ProgressHandleSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-progress-handle",
                    ...attrs,
                    primitive: ProgressHandlePrimitive,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.progressHandle(), props.class),
                },
                slots,
            );
    },
});
</script>
