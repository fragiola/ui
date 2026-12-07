<script lang="ts">
import {
    ResizeHandle as ResizeHandlePrimitive,
    type ResizeHandleSlots,
} from "@fragiola/calendar-vue/resize";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// ResizeHandle — a handle that resizes its event from `edge` (`start` or
// `end`), inside a Segment or a TimeEvent: a strip on that edge, the cursor
// its axis, a short grip on a timed event's edge while it is hovered. Hidden
// from assistive technology: the keyboard resizes a grabbed event with
// Shift and the arrows.
export default defineComponent({
    name: "EventCalendarResizeHandle",
    props: {
        edge: {
            type: String as PropType<"start" | "end">,
            required: true,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<ResizeHandleSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                ResizeHandlePrimitive,
                {
                    "data-slot": "event-calendar-resize-handle",
                    edge: props.edge,
                    class: withClass(schedule.resizeHandle(), props.class),
                },
                slots,
            );
    },
});
</script>
