<script lang="ts">
import {
    DragPreview as DragPreviewPrimitive,
    type DragPreviewSlots,
    type DragPreviewState,
} from "@fragiola/gantt-vue/drag";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withStateClass } from "./parts";

// DragPreview — the candidate span of a drag, once inside the Root: a dashed
// `ring` box where the bar would land, solid for a keyboard drag,
// `palette-danger` when refused. Its default slot (the candidate dates, from
// `{ preview }`) is the app's.
export default defineComponent({
    name: "GanttDragPreview",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<DragPreviewSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-drag-preview",
                    ...attrs,
                    primitive: DragPreviewPrimitive,
                    tag: "div",
                    as: props.as,
                    classes: withStateClass(
                        (state: DragPreviewState) =>
                            cn(
                                timeline.dragPreview(),
                                state.preview?.refused && timeline.danger(),
                            ),
                        props.class,
                    ),
                },
                slots,
            );
    },
});
</script>
