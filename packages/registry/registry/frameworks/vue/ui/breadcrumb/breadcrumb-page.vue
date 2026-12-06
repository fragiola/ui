<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Page — the current page: not a link.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="breadcrumb-page" aria-current="page" aria-disabled="true" :class="cn('rounded-md px-1 py-0.5 font-normal text-palette-contrast', props.class)"><slot /></span>
</template>
