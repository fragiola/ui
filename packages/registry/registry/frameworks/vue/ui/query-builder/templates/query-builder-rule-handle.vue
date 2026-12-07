<script setup lang="ts">
import { useRuleField } from "@fragiola/query-builder-vue";
import { type FieldLabels, fieldLabel } from "../labels";
import { Handle } from "../parts";

// A rule's handle, named by its field: "Rule: Age". Not exported (React's
// is a function of templates/simple.tsx).
const props = defineProps<{ fields: FieldLabels }>();

const { state } = useRuleField();
</script>

<template>
    <Handle :aria-label="`Rule: ${fieldLabel(props.fields, state.field)}`" />
</template>
