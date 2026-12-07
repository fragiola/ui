<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// FieldLabel — a field's or a value's label, truncated, inside its chip.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="pivot-table-field-label" :class="cn(pivot.fieldLabel(), props.class)"><slot /></span>
</template>
