<script lang="ts">
import type { AsProp } from "@fragiola/calendar-vue";
import {
    Selection as SelectionPrimitive,
    type SelectionSlots,
    type SelectionState,
} from "@fragiola/calendar-vue/selection";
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

// Selection — the selected range: a solid `ring` box over a faint `ring`
// fill, dashed while it is drawn (`pending`, read from the state: no
// attribute marks it). Hidden from assistive technology (the days and slots
// carry `data-selected`).
//
// React reads the state in its function `className`; Vue's is the
// primitive's `#render` slot, so the part renders its element there (the
// consumer's `#render` slot, its `as`, or a `div`), with the member's
// classes for the state in front of the consumer's.
export default defineComponent({
    name: "EventCalendarSelection",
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
    slots: Object as SlotsType<SelectionSlots>,
    setup(props, { slots }) {
        const render = (scope: {
            props: Record<string, unknown>;
            state: SelectionState;
            children: VNode;
        }) => {
            const element = {
                ...scope.props,
                class: cn(
                    schedule.selection(),
                    scope.state.pending && schedule.pending(),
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
                SelectionPrimitive,
                { "data-slot": "event-calendar-selection" },
                { default: slots.default, render },
            );
    },
});
</script>
