<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// An item's label, in its row. Hidden while the item renames.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="tree-label" :class="cn(tree.label(), props.class)"><slot /></span>
</template>
