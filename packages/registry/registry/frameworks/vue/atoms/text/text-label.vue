<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <label :class="cn('text-palette-accent text-sm font-medium block', props.class)"><slot /></label>
</template>
