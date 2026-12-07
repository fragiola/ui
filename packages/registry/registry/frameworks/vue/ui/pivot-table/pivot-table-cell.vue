<script setup lang="ts">
import { PivotTable as PivotTablePrimitive, type ValueGridCell } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Cell — a value cell (a `td`, its `cell` from Row's slot): its formatted
// value, the consumer's (the default slot gets its state), at the inline end.
const props = defineProps<{ cell: ValueGridCell; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Cell data-slot="pivot-table-cell" :cell="props.cell" :class="cn(pivot.cell(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Cell>
</template>
