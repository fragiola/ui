<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Head — the head (a `thead`): put `Cols` inside. Over the row headers
// when it is sticky (virtualization()).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Head data-slot="pivot-table-head" :class="cn(pivot.head(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Head>
</template>
