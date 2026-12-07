<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type ProgressSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// Progress — a bar's progress, from its start. Put the ProgressHandle
// inside: it sits at the progress's end.
export default defineComponent({
    name: "GanttProgress",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ProgressSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-progress",
                    ...attrs,
                    primitive: GanttPrimitive.Progress,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.progress(), props.class),
                },
                slots,
            );
    },
});
</script>
