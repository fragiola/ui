<script setup lang="ts">
import { type HeaderCellState, usePivotTableState } from "@fragiola/pivot-table-vue";
import Toggle from "../controls/pivot-table-toggle.vue";
import { type FieldLabels, headerLabel } from "../labels";
import HeaderLabel from "../pivot-table-header-label.vue";

// Template.Simple's header: its label, after its collapse toggle when it is
// a group. The label is a selection of the model: the header renders again
// only when it changes.
const props = defineProps<{ state: HeaderCellState; fields: FieldLabels }>();
const label = usePivotTableState((model) =>
    headerLabel(props.fields, model.get("pivot-table-json"), props.state),
);
</script>

<template>
    <HeaderLabel><Toggle :header="state" :label="label" />{{ label }}</HeaderLabel>
</template>
