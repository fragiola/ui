<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Label — Fragiola Primitives has no Combobox.Label: Text.Label with the
// field's label style, associated by the consumer (`for`). Inside a Field,
// Field.Label names the input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Text.Label data-slot="combobox-label" :class="cn(field.label(), props.class)"><slot /></Text.Label>
</template>
