<script lang="ts">
import {
    LinkHandle as LinkHandlePrimitive,
    type LinkHandleSlots,
} from "@fragiola/gantt-vue/linking";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// LinkHandle — starts a link from its bar's `end` (`start` or `finish`),
// inside a Bar: a `ring` ring past that end, shown while the row's timeline
// cell is hovered, the cursor a crosshair. Hidden from assistive
// technology.
export default defineComponent({
    name: "GanttLinkHandle",
    inheritAttrs: false,
    props: {
        end: { type: String as PropType<"start" | "finish">, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<LinkHandleSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-link-handle",
                    ...attrs,
                    primitive: LinkHandlePrimitive,
                    tag: "div",
                    as: props.as,
                    end: props.end,
                    classes: withClass(timeline.linkHandle(), props.class),
                },
                slots,
            );
    },
});
</script>
