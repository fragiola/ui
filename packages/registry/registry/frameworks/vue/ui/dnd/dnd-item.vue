<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// Item — a row to drag, when the page has none of its own: a card.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="dnd-item" :class="cn(drag.item(), props.class)">
        <slot />
    </div>
</template>
