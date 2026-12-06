<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Skeleton — `bg-palette-soft` (a role) + `animate-pulse`, which Tailwind
// stills under prefers-reduced-motion. The consumer sizes it with `class`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="skeleton" :class="cn('animate-pulse rounded-md bg-palette-soft', props.class)" />
</template>
