<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// What an empty tree shows, inside the root. Hidden while the tree has
// items. Its words are the default slot ("No items" unless given).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="tree-empty" :class="cn(tree.empty(), props.class)"><slot>No items</slot></div>
</template>
