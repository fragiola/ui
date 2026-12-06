<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Separator — the dash between the two ends, hidden from assistive
// technology (each end's group is named on its own).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span aria-hidden="true" data-slot="date-range-field-separator" :class="cn(field.separator(), props.class)"
        ><slot>–</slot></span
    >
</template>
