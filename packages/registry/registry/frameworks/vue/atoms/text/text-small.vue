<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <small :class="cn('text-palette-contrast text-xs italic', props.class)"><slot /></small>
</template>
