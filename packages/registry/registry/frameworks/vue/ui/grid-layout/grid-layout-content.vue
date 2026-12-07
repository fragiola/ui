<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// A card's content: the rest of the card.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="grid-layout-content" :class="cn(tile.content(), props.class)"><slot /></div>
</template>
