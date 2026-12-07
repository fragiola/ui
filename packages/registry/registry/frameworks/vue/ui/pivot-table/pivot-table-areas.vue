<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Areas — the field list: the areas, side by side as the pivot widens.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Areas data-slot="pivot-table-areas" :class="cn(pivot.areas(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Areas>
</template>
