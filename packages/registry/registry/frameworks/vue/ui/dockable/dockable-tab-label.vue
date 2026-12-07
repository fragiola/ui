<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// TabLabel — a tab's label, truncated with an ellipsis.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="dockable-tab-label" :class="cn(dock.tabLabel(), props.class)"><slot /></span>
</template>
