<script setup lang="ts">
import { MoreHorizontalIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Ellipsis — the gap. Only the icon is hidden: the sr-only label is what
// a screen reader announces.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="pagination-ellipsis" :class="cn('flex size-8 items-center justify-center text-palette-accent/85', props.class)">
        <MoreHorizontalIcon aria-hidden="true" class="size-icon" />
        <span class="sr-only">More pages</span>
    </span>
</template>
