<script setup lang="ts">
import { DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";

// The body (`rowgroup`), the layer the engine moves with the rows. No look
// of its own: the rows carry it.
</script>

<template>
    <DataGridPrimitive.Body data-slot="data-grid-body">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DataGridPrimitive.Body>
</template>
