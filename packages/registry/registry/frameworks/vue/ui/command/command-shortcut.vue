<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Shortcut — `menu.shortcut`, the keyboard hint at the item's inline end.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <kbd data-slot="command-shortcut" :class="cn(menu.shortcut(), 'font-sans', props.class)"><slot /></kbd>
</template>
