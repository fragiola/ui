<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// List — a list to sort, when the page has none of its own: a column.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="dnd-list" :class="cn(drag.list(), props.class)">
        <slot />
    </div>
</template>
