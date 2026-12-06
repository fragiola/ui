<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Handle — the swipe affordance: a small palette-line bar, drawer-specific.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="drawer-handle"
        aria-hidden="true"
        :class="cn('mx-auto mt-3 mb-2 h-1.5 w-10 shrink-0 rounded-pill bg-palette-line', props.class)"
    ><slot /></div>
</template>
