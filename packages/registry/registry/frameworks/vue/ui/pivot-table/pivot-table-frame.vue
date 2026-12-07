<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Frame — the table's scroll frame (`sheet`'s): put the Table in it. With
// virtualization() it is the element that scrolls: give it a height, and
// the feature its `scrollElement` (the Frame's `$el`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="pivot-table-frame" :class="cn(pivot.frame(), props.class)"><slot /></div>
</template>
