<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Link — a step the reader can go back to.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <a data-slot="breadcrumb-link" :class="cn(foundation.secondary(), foundation.hover(), foundation.focus(), 'rounded-md px-1 py-0.5 transition-colors duration-150 hover:text-palette-contrast', props.class)"><slot /></a>
</template>
