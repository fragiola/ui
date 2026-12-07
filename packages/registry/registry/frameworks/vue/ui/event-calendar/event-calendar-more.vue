<script lang="ts">
import {
    Calendar as CalendarPrimitive,
    type MoreSlots,
} from "@fragiola/calendar-vue";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// More — a day's "+N more", rendered while some of its events do not fit: what it
// opens is the app's (`@more-click` on the Root), or the layer's
// MorePopover.
//
// A render function, not a template: the consumer's slots reach the
// primitive as they are, so a template's stable slots stay stable (the
// package then calls them again only for what changed).
export default defineComponent({
    name: "EventCalendarMore",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<MoreSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                CalendarPrimitive.More,
                {
                    "data-slot": "event-calendar-more",
                    class: cn(schedule.more(), props.class),
                },
                slots,
            );
    },
});
</script>
