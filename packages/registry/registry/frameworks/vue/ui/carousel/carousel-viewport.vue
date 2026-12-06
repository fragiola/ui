<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Viewport — the frame the slides scroll in and the arrows sit on.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="carousel-viewport" :class="cn('relative', props.class)"><slot /></div>
</template>
