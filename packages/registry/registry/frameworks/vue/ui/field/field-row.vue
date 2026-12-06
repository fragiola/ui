<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Row — THE BOX: border, background, height, radius and focus ring. Wraps
// the body and the addons; overflow-hidden clips the corners, so no child
// declares radius.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="field-row" :class="cn(field.row(), props.class)"><slot /></div>
</template>
