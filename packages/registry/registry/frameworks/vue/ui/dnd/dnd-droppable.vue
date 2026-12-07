<script lang="ts">
import {
    Droppable as DroppablePrimitive,
    type DroppableState,
} from "@fragiola/dnd-vue/droppable";
import {
    type Component,
    Comment,
    cloneVNode,
    defineComponent,
    Fragment,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
    type VNode,
} from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// Droppable — makes its one child a drop target. A source it refuses turns
// it danger, from its state: a palette takes no Tailwind variant
// (families/drag.ts). The danger member comes last, so a palette class the
// consumer gives (the palette channel) does not swallow it. `id`, the
// options and the listeners (`@drop`, `@drag-enter`, …) fall through.
//
// A render function, not a template: the package's component gives its
// state only to its default slot, so the classes go on the slot's one
// child from there (React's function `className`), and `as` becomes that
// child, its content inside.

/** The slot's nodes that render something: a `v-if` comment out, a lone fragment opened. */
function rendered(nodes: VNode[] | undefined): VNode[] {
    const found = (nodes ?? []).filter((node) => node.type !== Comment);
    const [only] = found;
    if (
        found.length === 1 &&
        only?.type === Fragment &&
        Array.isArray(only.children)
    ) {
        const inner = rendered(only.children as VNode[]);
        if (inner.length === 1) return inner;
    }
    return found;
}

export default defineComponent({
    name: "DndDroppable",
    props: {
        /** The tag or component to render when there is no child to wrap; the slot is its content. */
        as: {
            type: [String, Object, Function] as PropType<string | Component>,
            default: undefined,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<{
        default?: (scope: { state: DroppableState }) => VNode[];
    }>,
    setup(props, { slots }) {
        return () =>
            h(DroppablePrimitive, null, {
                default: ({ state }: { state: DroppableState }) => {
                    const className = cn(
                        drag.droppable(),
                        props.class,
                        state.refused && drag.refused(),
                    );
                    const content = slots.default?.({ state });
                    const tag = props.as;
                    if (typeof tag === "string") {
                        return [h(tag, { class: className }, content)];
                    }
                    if (tag !== undefined) {
                        return [
                            h(tag, { class: className }, { default: () => content }),
                        ];
                    }
                    const nodes = rendered(content);
                    const [child] = nodes;
                    // Anything but one child is the package's to report.
                    if (nodes.length !== 1 || !child) return content;
                    return [cloneVNode(child, { class: className }, true)];
                },
            });
    },
});
</script>
