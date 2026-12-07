<script setup lang="ts" generic="TRow">
import {
    DataGrid as DataGridPrimitive,
    type HeaderRowInfo,
} from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A header row (`role="row"`), with its `line` rule. Without `row`, the one
// HeaderRows renders, else the columns' row.
const props = defineProps<{
    row?: HeaderRowInfo<TRow> | undefined;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <DataGridPrimitive.HeaderRow
        data-slot="data-grid-header-row"
        :row="props.row as HeaderRowInfo | undefined"
        :class="props.class ? cn(sheet.headerRow(), props.class) : sheet.headerRow()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.HeaderRow>
</template>
