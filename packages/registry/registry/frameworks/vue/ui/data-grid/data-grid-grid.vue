<script setup lang="ts">
import { DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// The grid (`role="grid"` with navigation(), else `table`) and the sizer.
// Name it (`aria-label`): the package sets no names.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DataGridPrimitive.Grid
        data-slot="data-grid-grid"
        :class="props.class ? cn(sheet.grid(), props.class) : sheet.grid()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.Grid>
</template>
