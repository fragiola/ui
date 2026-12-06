<script setup lang="ts">
import { MoreHorizontalIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Ellipsis — a non-interactive marker for collapsed steps. Only the icon is
// hidden: the sr-only label is what a screen reader announces.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="breadcrumb-ellipsis" :class="cn('flex size-icon items-center justify-center', props.class)">
        <MoreHorizontalIcon aria-hidden="true" class="size-icon" />
        <span class="sr-only">More</span>
    </span>
</template>
