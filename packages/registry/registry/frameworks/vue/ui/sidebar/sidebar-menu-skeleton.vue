<script setup lang="ts">
import { type HTMLAttributes, useId } from "vue";
import { cn } from "#/lib/cn";
import { Skeleton } from "#/ui/skeleton";

// MenuSkeleton — skeleton rows. The text width varies between 50% and 90%
// so a loading list does not read as a grid, derived from useId (not
// Math.random) so the server and the client agree on it.
const props = defineProps<{
    showIcon?: boolean;
    class?: HTMLAttributes["class"];
}>();
// A string hash, so neighbouring ids land far apart.
const seed = [...(useId() ?? "")].reduce(
    (hash, char) => (hash * 31 + char.charCodeAt(0)) % 9973,
    7,
);
const width = `${50 + (seed % 41)}%`;
</script>

<template>
    <div data-slot="sidebar-menu-skeleton" :class="cn('flex h-8 items-center gap-2 rounded-md px-2', props.class)">
        <Skeleton v-if="props.showIcon" class="size-icon" />
        <Skeleton class="h-4 max-w-(--skeleton-width) flex-1" :style="{ '--skeleton-width': width }" />
    </div>
</template>
