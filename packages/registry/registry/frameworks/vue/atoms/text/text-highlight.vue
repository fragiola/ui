<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span :class="cn('text-palette-contrast text-sm', props.class)"><slot /></span>
</template>
