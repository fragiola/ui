<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type LinkSlots,
    type LinkState,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, inject, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withStateClass } from "./parts";

// Link — a link's path: `line`, `ring` when selected, `palette-danger` on
// the critical path, ending in the layer's arrow (unless given
// `marker-end`).
export default defineComponent({
    name: "GanttLink",
    inheritAttrs: false,
    props: {
        linkId: { type: String as PropType<string>, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<LinkSlots>,
    setup(props, { attrs, slots }) {
        const marker = inject<string | undefined>("gantt-links-marker", undefined);
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-link",
                    "marker-end": marker && `url(#${marker})`,
                    ...attrs,
                    primitive: GanttPrimitive.Link,
                    tag: "path",
                    as: props.as,
                    linkId: props.linkId,
                    classes: withStateClass(
                        (state: LinkState) =>
                            cn(timeline.link(), state.critical && timeline.danger()),
                        props.class,
                    ),
                },
                slots,
            );
    },
});
</script>
