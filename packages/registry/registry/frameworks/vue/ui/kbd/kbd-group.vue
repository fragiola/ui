<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// KbdGroup — the keys of a combination, side by side (a `<kbd>` holding
// `<kbd>`s, as HTML nests them).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <kbd data-slot="kbd-group" :class="cn('inline-flex items-center gap-1 font-sans', props.class)"><slot /></kbd>
</template>
