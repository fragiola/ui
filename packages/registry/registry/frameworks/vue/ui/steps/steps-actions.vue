<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Actions — Back and Next, side by side.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="steps-actions" :class="cn('flex gap-2', props.class)"><slot /></div>
</template>
