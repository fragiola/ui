<script setup lang="ts">
import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";

// Body — the body (a `tbody`): put `Rows` inside.
</script>

<template>
    <PivotTablePrimitive.Body data-slot="pivot-table-body">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PivotTablePrimitive.Body>
</template>
