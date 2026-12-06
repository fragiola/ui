<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <strong :class="cn('text-palette-contrast text-sm font-semibold', props.class)"><slot /></strong>
</template>
