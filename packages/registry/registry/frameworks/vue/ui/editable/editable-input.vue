<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control (`field.control`), the form control. Name it (a
// Field.Label, a `<label for>` its `id`, or `aria-label`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.Input data-slot="editable-input" :class="cn(field.control(), props.class)" />
</template>
