<script setup lang="ts" generic="TRow">
import { DataGrid as DataGridPrimitive, type RowInfo } from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A body row (`role="row"`): its rule, hover, active and selected fills.
const props = defineProps<{
    row: RowInfo<TRow>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DataGridPrimitive.Row
        data-slot="data-grid-row"
        :row="props.row as RowInfo"
        :class="props.class ? cn(sheet.row(), props.class) : sheet.row()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.Row>
</template>
