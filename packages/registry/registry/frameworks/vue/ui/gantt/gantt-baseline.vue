<script lang="ts">
import {
    Baseline as BaselinePrimitive,
    type BaselineSlots,
} from "@fragiola/gantt-vue/baselines";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// Baseline — a task's planned span (nothing for a task without one), inside
// a TimelineCell, beside the Bar: a `line` ghost under the bar. Only the
// baselines feature's parts import `@fragiola/gantt-vue/baselines`.
export default defineComponent({
    name: "GanttBaseline",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<BaselineSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-baseline",
                    ...attrs,
                    primitive: BaselinePrimitive,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.baseline(), props.class),
                },
                slots,
            );
    },
});
</script>
