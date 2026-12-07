<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type ToggleSlots,
} from "@fragiola/gantt-vue";
import { ChevronRightIcon } from "@lucide/vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// Toggle — a summary's toggle (by pointer; the keyboard expands from the
// row's cells): a chevron unless given a default slot, invisible on a row
// that cannot expand.
export default defineComponent({
    name: "GanttToggle",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<ToggleSlots>,
    setup(props, { attrs, slots }) {
        const chevron = () => [h(ChevronRightIcon, { class: iconSize.buttonSm })];
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-toggle",
                    ...attrs,
                    primitive: GanttPrimitive.Toggle,
                    tag: "span",
                    as: props.as,
                    classes: withClass(timeline.toggle(), props.class),
                },
                slots.default ? slots : { ...slots, default: chevron },
            );
    },
});
</script>
