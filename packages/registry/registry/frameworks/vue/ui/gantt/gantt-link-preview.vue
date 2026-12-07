<script lang="ts">
import {
    LinkPreview as LinkPreviewPrimitive,
    type LinkPreviewSlots,
    type LinkPreviewState,
} from "@fragiola/gantt-vue/linking";
import type { AsProp } from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import GanttPart from "./gantt-part.vue";
import { withStateClass } from "./parts";

// LinkPreview — the link being drawn, once inside the Root (with Links: it
// is a path in their layer): a dashed `ring` stroke, `palette-danger` while
// the target is refused.
export default defineComponent({
    name: "GanttLinkPreview",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<LinkPreviewSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-link-preview",
                    ...attrs,
                    primitive: LinkPreviewPrimitive,
                    tag: "path",
                    as: props.as,
                    classes: withStateClass(
                        (state: LinkPreviewState) =>
                            cn(
                                timeline.linkPreview(),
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
