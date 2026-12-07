<script setup lang="ts">
import { type FieldName, PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Field — a field in an area (`field`): a chip. Its label and its controls
// (a FieldFilter) are the consumer's. With dragAndDrop() it is a tab stop of
// its own that the pointer drags and Space grabs.
const props = defineProps<{ field: FieldName; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PivotTablePrimitive.Field data-slot="pivot-table-field" :field="props.field" :class="cn(pivot.field(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Field>
</template>
