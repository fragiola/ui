<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Inset (INSIDE) — child of Body, inside the padding: a search icon, a
// password eye button. No divider and no border. There is deliberately no
// Field.Control: the bare controls already are Fragiola Primitives'
// Field.Control with field.control().
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="field-inset" :class="cn(field.inset(), props.class)"><slot /></div>
</template>
