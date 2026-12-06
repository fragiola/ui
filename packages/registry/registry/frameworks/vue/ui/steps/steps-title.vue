<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Title — the step's name, in contrast once current or done.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="steps-title" :class="cn('block text-sm font-medium text-palette-accent/85 group-aria-[current=step]/step:text-palette-contrast group-data-completed/step:text-palette-contrast', props.class)"><slot /></span>
</template>
