<script setup lang="ts">
import type { FieldLabels } from "../labels";
import Row from "../pivot-table-row.vue";
import SimpleCell from "./pivot-table-simple-cell.vue";

// Template.Simple's row: a Row whose slot renders each of its parts.
defineProps<{ rowIndex: number; fields: FieldLabels }>();
</script>

<template>
    <Row :row-index="rowIndex" v-slot="{ cell }"><SimpleCell :cell="cell" :fields="fields" /></Row>
</template>
