<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";

// TaskName — a task's name in the name Cell, after its Toggle: takes the
// rest of the cell, truncated.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="gantt-task-name" :class="cn(timeline.name(), props.class)">
        <slot />
    </span>
</template>
