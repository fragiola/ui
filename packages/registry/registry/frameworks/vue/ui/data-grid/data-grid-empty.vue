<script setup lang="ts">
import { DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// What the grid shows while it has no rows: "No rows" unless given a
// default slot. Place it after the Header.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DataGridPrimitive.Empty
        data-slot="data-grid-empty"
        :class="props.class ? cn(sheet.empty(), props.class) : sheet.empty()"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot>No rows</slot>
    </DataGridPrimitive.Empty>
</template>
