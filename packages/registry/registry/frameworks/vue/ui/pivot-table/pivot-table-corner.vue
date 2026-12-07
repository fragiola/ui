<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Corner — the corner (a `td`) above the row headers: the head's fill.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Corner data-slot="pivot-table-corner" :class="cn(pivot.corner(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Corner>
</template>
