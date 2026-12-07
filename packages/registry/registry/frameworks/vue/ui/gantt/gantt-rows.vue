<script lang="ts">
import {
    type AsProp,
    Gantt as GanttPrimitive,
    type RowsSlots,
} from "@fragiola/gantt-vue";
import { defineComponent, h, type HTMLAttributes, type PropType, type SlotsType } from "vue";
import GanttPart from "./gantt-part.vue";

// Rows — the rows' layer: its default slot (`v-slot="{ task, row }"`)
// renders a Row per visible row. A render function, so the slot reaches the
// virtual window as it is (a template's stable slot is called once per row
// and kept).
export default defineComponent({
    name: "GanttRows",
    inheritAttrs: false,
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
        as: { type: [String, Object, Function] as PropType<AsProp>, required: false },
    },
    slots: Object as SlotsType<RowsSlots>,
    setup(props, { attrs, slots }) {
        return () =>
            h(
                GanttPart,
                {
                    "data-slot": "gantt-rows",
                    ...attrs,
                    primitive: GanttPrimitive.Rows,
                    tag: "div",
                    as: props.as,
                    classes: props.class,
                },
                slots,
            );
    },
});
</script>
