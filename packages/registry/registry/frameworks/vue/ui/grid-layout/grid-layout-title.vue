<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// A card's name, as text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="grid-layout-title" :class="cn(tile.title(), props.class)"><slot /></span>
</template>
