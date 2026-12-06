<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — a <nav> around the strip of pages.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <nav data-slot="pagination" aria-label="Pagination" :class="cn('flex flex-col gap-2', props.class)"><slot /></nav>
</template>
