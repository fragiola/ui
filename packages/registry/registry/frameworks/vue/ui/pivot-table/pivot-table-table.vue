<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Table — a treegrid (compact) or a grid (tabular), one tab stop. Name it
// (`aria-label`). Put it in a Frame, which scrolls it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Table data-slot="pivot-table-table" :class="cn(pivot.table(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Table>
</template>
