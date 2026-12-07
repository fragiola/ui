<script lang="ts">
import {
    type RowSlots,
    PivotTable as PivotTablePrimitive,
} from "@fragiola/pivot-table-vue";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Row — a row (a `tr`, its `row-index` from Cols' or Rows' slot): its
// default slot (`v-slot="{ cell }"`) renders each of its parts (a Corner, a
// HeaderCell or a Cell). Opaque, with a row's hover; `soft` on the grand
// total.
//
// A render function, not a template: the package calls a stable slot again
// only for the part that changed, so the consumer's slots are handed over
// as they are (a template's `<slot>` would make them new on every render).
export default defineComponent({
    name: "PivotTableRow",
    props: {
        rowIndex: { type: Number, required: true },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<RowSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                PivotTablePrimitive.Row,
                {
                    "data-slot": "pivot-table-row",
                    rowIndex: props.rowIndex,
                    class: cn(pivot.row(), props.class),
                },
                slots,
            );
    },
});
</script>
