<script setup lang="ts" generic="TRow">
import {
    DataGrid as DataGridPrimitive,
    type HeaderCellInfo,
} from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A header cell (`columnheader`), a column's or a group's. Without a
// default slot, the package's content (the column's `renderHeaderCell`,
// else its `name`); with one, only it — put `headerCellContent(cell)` (from
// the package) in a Label, beside the feature pieces.
const props = defineProps<{
    cell: HeaderCellInfo<TRow>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DataGridPrimitive.HeaderCell
        data-slot="data-grid-header-cell"
        :cell="props.cell as HeaderCellInfo"
        :class="props.class ? cn(sheet.headerCell(), props.class) : sheet.headerCell()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.HeaderCell>
</template>
