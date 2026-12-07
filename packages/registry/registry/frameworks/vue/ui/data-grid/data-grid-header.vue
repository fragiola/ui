<script setup lang="ts">
import { DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// The sticky header (`rowgroup`), opaque on `soft`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DataGridPrimitive.Header
        data-slot="data-grid-header"
        :class="props.class ? cn(sheet.header(), props.class) : sheet.header()"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.Header>
</template>
