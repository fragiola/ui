<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// ListSpacer — the list's place in a scale row below the top one: as wide as
// the whole list (the Root's `columns`), sticky and opaque, hidden from
// assistive technology.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div aria-hidden="true" data-slot="gantt-list-spacer" :class="cn(timeline.listSpacer(), props.class)">
        <slot />
    </div>
</template>
