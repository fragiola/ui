<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Body — the control's area inside the box. No border and no background:
// the Row draws the box. Holds the bare control and, optionally, Insets.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="field-body" :class="cn(field.body(), props.class)"><slot /></div>
</template>
