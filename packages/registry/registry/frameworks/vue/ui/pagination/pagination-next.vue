<script setup lang="ts">
import { ChevronRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// Next — Previous's mirror: the label ("Next" by default), then the
// chevron, inverted under RTL.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Clickable.Link
        data-slot="pagination-next"
        variant="ghost"
        size="sm"
        :class="cn('gap-1.5 px-2.5', props.class)"
        aria-label="Go to next page"
    >
        <slot>Next</slot>
        <ChevronRightIcon class="size-icon rtl:rotate-180" />
    </Clickable.Link>
</template>
