<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span :class="cn('palette-danger text-xs text-palette-accent', props.class)"><slot /></span>
</template>
