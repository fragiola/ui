<script lang="ts">
import type { AsProp } from "@fragiola/calendar-vue";
import {
    DragPreview as DragPreviewPrimitive,
    type DragPreviewSlots,
    type DragPreviewState,
} from "@fragiola/calendar-vue/drag-and-drop";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
    type VNode,
} from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// DragPreview — the landing place of a moved, resized or dropped-in
// event: a dashed `ring` box over a faint `ring` fill, solid for an event
// coming in from outside (`external`, read from the state's
// `preview.kind`: no attribute marks it). Its content (the event's title,
// its new times) is the app's. A target the calendar refuses (a
// constraint, `validRange`) shows none.
//
// React reads the state in its function `className`; Vue's is the
// primitive's `#render` slot, so the part renders its element there (the
// consumer's `#render` slot, its `as`, or a `div`), with the member's
// classes for the state in front of the consumer's.
export default defineComponent({
    name: "EventCalendarDragPreview",
    props: {
        as: {
            type: [String, Object, Function] as PropType<AsProp>,
            required: false,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<DragPreviewSlots>,
    setup(props, { slots }) {
        const render = (scope: {
            props: Record<string, unknown>;
            state: DragPreviewState;
            children: VNode;
        }) => {
            const element = {
                ...scope.props,
                class: cn(
                    schedule.dragPreview(),
                    scope.state.preview.kind === "external" && schedule.external(),
                    props.class,
                ),
            };
            if (slots.render)
                return slots.render({ ...scope, props: element });
            const as = props.as ?? "div";
            return [
                typeof as === "string"
                    ? h(as, element, [scope.children])
                    : h(as, element, { default: () => [scope.children] }),
            ];
        };
        return () =>
            h(
                DragPreviewPrimitive,
                { "data-slot": "event-calendar-drag-preview" },
                { default: slots.default, render },
            );
    },
});
</script>
