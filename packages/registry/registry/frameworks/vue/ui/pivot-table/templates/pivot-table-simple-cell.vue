<script setup lang="ts">
import type { GridCell } from "@fragiola/pivot-table-vue";
import { type FieldLabels, formatValue } from "../labels";
import Cell from "../pivot-table-cell.vue";
import Corner from "../pivot-table-corner.vue";
import HeaderCell from "../pivot-table-header-cell.vue";
import SimpleHeader from "./pivot-table-simple-header.vue";

// Template.Simple's part of a row: the corner, a header (its label after
// its collapse toggle) or a value cell, formatted by its aggregator's kind.
defineProps<{ cell: GridCell; fields: FieldLabels }>();
</script>

<template>
    <Corner v-if="cell.part === 'corner'" />
    <HeaderCell v-else-if="cell.part === 'header-cell'" :cell="cell" v-slot="state">
        <SimpleHeader :state="state" :fields="fields" />
    </HeaderCell>
    <Cell v-else :cell="cell" v-slot="state">{{ formatValue(state.value, state.kind) }}</Cell>
</template>
