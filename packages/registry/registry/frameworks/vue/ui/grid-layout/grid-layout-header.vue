<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// A card's top row: its drag handle, its title and its actions.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="grid-layout-header" :class="cn(tile.header(), props.class)"><slot /></div>
</template>
