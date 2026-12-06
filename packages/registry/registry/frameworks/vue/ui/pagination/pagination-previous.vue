<script setup lang="ts">
import { ChevronLeftIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// Previous — a ghost Clickable.Link with a chevron. The chevron inverts
// under RTL: no logical utility covers an icon's direction, so
// `rtl:rotate-180` does, the most likely silent failure here. The label
// defaults to "Previous".
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Clickable.Link
        data-slot="pagination-previous"
        variant="ghost"
        size="sm"
        :class="cn('gap-1.5 px-2.5', props.class)"
        aria-label="Go to previous page"
    >
        <ChevronLeftIcon class="size-icon rtl:rotate-180" />
        <slot>Previous</slot>
    </Clickable.Link>
</template>
