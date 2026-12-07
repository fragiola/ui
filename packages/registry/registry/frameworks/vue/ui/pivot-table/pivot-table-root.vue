<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Root — the pivot table: owns the engine of its model and gives its parts
// their subscriptions. Put the field list (Areas) and the table (a Frame
// holding a Table) inside, in any layout. `records`, `fields`,
// `default-config` or `v-model:config`, `model`, `features`,
// `aggregators`, `pivot-table-ref` and `@announce` fall through to the
// package's Root; its default slot gets its state.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Root data-slot="pivot-table" :class="cn(pivot.root(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Root>
</template>
