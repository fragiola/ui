<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type LinksSlots,
} from "@fragiola/gantt-vue";
import {
    defineComponent,
    h,
    type HTMLAttributes,
    type PropType,
    provide,
    type SlotsType,
    useId,
    type VNode,
} from "vue";
import { timeline } from "#/families/timeline";
import GanttPart from "./gantt-part.vue";
import { withClass } from "./parts";

// The arrow's box (eight units square, its tip at 7, 4).
const ARROW_BOX = [0, 0, 8, 8].join(" ");

// Links — the links' layer (an `svg` the package places): its default slot
// (`v-slot="{ linkId }"`) renders a Link per visible link. It holds the
// arrow its links end in (a marker filled with each link's own stroke, its
// id unique, given to the Links inside); a `#render` slot of the app's
// replaces the layer and its marker.
export default defineComponent({
    name: "GanttLinks",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<LinksSlots>,
    setup(props, { attrs, slots }) {
        const marker = `gantt-arrow-${useId()}`;
        provide("gantt-links-marker", marker);
        // The layer's `svg`, with the arrow in its `defs`.
        const layer = (own: Record<string, unknown>, children: VNode) =>
            h("svg", own, [
                h("defs", [
                    h(
                        "marker",
                        {
                            id: marker,
                            viewBox: ARROW_BOX,
                            refX: "7",
                            refY: "4",
                            markerWidth: "4",
                            markerHeight: "4",
                            orient: "auto-start-reverse",
                        },
                        [h("path", { d: "M0,0L8,4L0,8Z", fill: "context-stroke" })],
                    ),
                ]),
                children,
            ]);
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-links",
                    ...attrs,
                    primitive: GanttPrimitive.Links,
                    tag: "svg",
                    as: props.as,
                    classes: withClass(timeline.links(), props.class),
                    element: layer,
                },
                slots,
            );
    },
});
</script>
