<script lang="ts">
import type { AsProp, RenderSlotProps } from "@fragiola/gantt-vue";
import {
    type Component,
    defineComponent,
    h,
    type PropType,
    type StyleValue,
    type VNode,
} from "vue";

// The one way the parts render their primitive (not a part of the
// namespace). A part whose classes (or style) read the primitive's state —
// the critical path's and a refused candidate's `danger`, the name cell's
// level — renders the primitive's element itself through its `#render`
// slot, which hands it the state, and binds them there (React's function
// className). Any other part passes its classes (and style) as they are and
// the primitive merges them, so the slots stay the consumer's own (the
// collection parts memoise a template's stable slots). `as` and the
// consumer's `#render` keep working: the element is `as` (else the
// primitive's own tag), and a consumer's `#render` receives the props with
// the classes already in them. `element` draws the element itself (the
// links' layer, with its arrow).
//
// A state style goes over the primitive's: its keys are the parts' own
// (`--gantt-level`), none structural.

export default defineComponent({
    name: "GanttPart",
    inheritAttrs: false,
    props: {
        /** the adapter's primitive */
        primitive: { type: [Object, Function] as PropType<Component>, required: true },
        /** the primitive's own tag, when the part renders its element */
        tag: { type: String, required: true },
        /** the part's classes: a value, or a function of the primitive's state */
        classes: {
            type: [String, Array, Object, Function] as PropType<unknown>,
            required: false,
        },
        /** the part's style: a value, or a function of the primitive's state */
        styles: {
            type: [String, Array, Object, Function] as PropType<unknown>,
            required: false,
        },
        as: {
            type: [String, Object, Function] as PropType<AsProp>,
            required: false,
        },
        element: {
            type: Function as PropType<
                (props: Record<string, unknown>, children: VNode) => VNode
            >,
            required: false,
        },
    },
    setup(props, { attrs, slots }) {
        return () => {
            const { primitive, tag, as, element } = props;
            const className = props.classes;
            const style = props.styles;
            const stated =
                typeof className === "function" ||
                typeof style === "function" ||
                (element !== undefined && !slots.render);
            if (!stated) {
                return h(primitive, { ...attrs, as, class: className, style }, slots);
            }
            const consumer = slots.render;
            const render = ({ props: given, state, children }: RenderSlotProps<unknown>) => {
                const merged: Record<string, unknown> = {
                    ...given,
                    class:
                        typeof className === "function"
                            ? (className as (state: unknown) => unknown)(state)
                            : className,
                };
                if (typeof style === "function") {
                    merged.style = [given.style, (style as (state: unknown) => StyleValue)(state)];
                }
                if (consumer) return consumer({ props: merged, state, children });
                if (element && as === undefined) return [element(merged, children)];
                const type = as ?? tag;
                return [
                    typeof type === "string"
                        ? h(type, merged, [children])
                        : h(type, merged, { default: () => [children] }),
                ];
            };
            return h(
                primitive,
                {
                    ...attrs,
                    style: typeof style === "function" ? undefined : style,
                },
                { ...slots, render },
            );
        };
    },
});
</script>
