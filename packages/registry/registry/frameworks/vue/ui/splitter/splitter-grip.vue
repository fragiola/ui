<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { split } from "#/families/split";
import { cn } from "#/lib/cn";

// A separator's grip, shown while it is hovered, dragged or focused.
// Decorative: the separator carries the name and the values.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="splitter-grip" aria-hidden="true" :class="cn(split.grip(), props.class)"><slot /></span>
</template>
