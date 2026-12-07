<script setup lang="ts" generic="TRow">
import { type CellInfo, DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A body cell (`gridcell` with navigation(), else `cell`). Without a
// default slot, the column's `renderCell` (its editor while edited), else
// its value as text.
const props = defineProps<{
    cell: CellInfo<TRow>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DataGridPrimitive.Cell
        data-slot="data-grid-cell"
        :cell="props.cell as CellInfo"
        :class="props.class ? cn(sheet.cell(), props.class) : sheet.cell()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.Cell>
</template>
