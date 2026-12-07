<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Value — a value of the values area (`value-id`): a chip holding its
// ValueMenu.
const props = defineProps<{ valueId: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Value data-slot="pivot-table-value" :value-id="props.valueId" :class="cn(pivot.value(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Value>
</template>
