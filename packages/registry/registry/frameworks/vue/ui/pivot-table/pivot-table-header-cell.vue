<script lang="ts">
import {
    type HeaderCellSlots,
    type HeaderGridCell,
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

// A compact row header's depth: its key's length past the first level (a
// tabular header sits in a column per level, unindented). Read from the
// cell, which holds the header its state is made of (React reads the state).
function depthOf(cell: HeaderGridCell): number {
    return cell.axis === "rows" && cell.header.level === 0
        ? Math.max(cell.header.key.length - 1, 0)
        : 0;
}

// HeaderCell — a header cell (a `th`, its `cell` from Row's slot): a column
// header on the head's fill, or a row header indented by its depth
// (`--pivot-depth`, set here before the consumer's `style`). Its content — a
// HeaderLabel with a Toggle and the key's label — is the consumer's: the
// default slot gets its state.
//
// A render function, as Row's: the consumer's slots go to the package as
// they are.
export default defineComponent({
    name: "PivotTableHeaderCell",
    props: {
        cell: {
            type: Object as PropType<HeaderGridCell>,
            required: true,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<HeaderCellSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                PivotTablePrimitive.HeaderCell,
                {
                    "data-slot": "pivot-table-header-cell",
                    cell: props.cell,
                    class: cn(pivot.headerCell(), props.class),
                    style: { "--pivot-depth": depthOf(props.cell) },
                },
                slots,
            );
    },
});
</script>
