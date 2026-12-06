<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Text — the title and description beside the indicator, lined up with its
// centre.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="steps-text" :class="cn('flex flex-col gap-0.5 pt-1.5', props.class)"><slot /></span>
</template>
