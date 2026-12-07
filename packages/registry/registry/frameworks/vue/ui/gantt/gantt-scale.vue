<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type ScaleSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// Scale — the scale header (sticky at the block start, the package's): its
// default slot (`v-slot="{ unit, index }"`) renders a ScaleRow per scale
// row, top first. A render function, so the slot reaches the primitive as
// it is (it calls it once per row).
export default defineComponent({
    name: "GanttScale",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ScaleSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-scale",
                    ...attrs,
                    primitive: GanttPrimitive.Scale,
                    tag: "div",
                    as: props.as,
                    classes: withClass(timeline.scale(), props.class),
                },
                slots,
            );
    },
});
</script>
