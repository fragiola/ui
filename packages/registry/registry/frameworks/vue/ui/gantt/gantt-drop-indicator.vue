<script lang="ts">
import {
    DropIndicator as DropIndicatorPrimitive,
    type DropIndicatorSlots,
    type DropIndicatorState,
} from "@fragiola/gantt-vue/reorder";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withStateClass } from "./parts";

// DropIndicator — where a dragged row lands, once inside the Root: a `ring`
// line before or after the target row, a `ring` box around a summary the
// row would go inside, `palette-danger` when the move is refused.
export default defineComponent({
    name: "GanttDropIndicator",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<DropIndicatorSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-drop-indicator",
                    ...attrs,
                    primitive: DropIndicatorPrimitive,
                    tag: "div",
                    as: props.as,
                    classes: withStateClass(
                        (state: DropIndicatorState) =>
                            cn(
                                timeline.dropIndicator(),
                                state.indicator?.refused && timeline.danger(),
                            ),
                        props.class,
                    ),
                },
                slots,
            );
    },
});
</script>
