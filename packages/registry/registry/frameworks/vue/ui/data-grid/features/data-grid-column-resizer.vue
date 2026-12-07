<script setup lang="ts" generic="TRow">
import { type HeaderCellInfo, useDataGrid } from "@fragiola/data-grid-vue";
import { useColumnResizer } from "@fragiola/data-grid-vue/column-resize";
import { computed, type HTMLAttributes, useAttrs } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { installed } from "./installed";

// A column's resize handle (columnResize()), built with the package's
// `useColumnResizer`: a vertical `separator` on the header cell's boundary
// with the columns that scroll — its end edge, its start edge for a column
// pinned at the end (`data-edge`). A drag resizes the column; F2 (or Tab
// among the cell's controls) hands it the keys: the arrows move it 10px
// (Shift: 50), Home / End go to the limits, Enter (or a double click) fits
// the column to its content, Escape gives the keys back. Named "Resize
// <column>" unless given an `aria-label`. Nothing without columnResize()
// installed, or under a column that does not resize.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    /** The header cell whose column (or group's columns) it resizes. */
    cell: HeaderCellInfo<TRow>;
    class?: HTMLAttributes["class"];
}>();

const attrs = useAttrs();
const { model } = useDataGrid<TRow>();
const resizer = useColumnResizer<TRow>(() => props.cell);
const shown = computed(
    () => installed(model, "columnResize") && resizer.state.value.resizable,
);
// the consumer's attributes over the name, the hook's props over both (read
// at render: the attributes are not reactive)
const bound = () => ({
    "data-slot": "data-grid-column-resizer",
    "data-edge": resizer.state.value.edge,
    "aria-label": `Resize ${props.cell.column?.name ?? props.cell.group?.name ?? props.cell.key}`,
    ...attrs,
    ...resizer.props.value,
});
</script>

<template>
    <div v-if="shown" v-bind="bound()" :class="cn(sheet.columnResizer(), props.class)" />
</template>
