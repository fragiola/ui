<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// GroupLabel — a group's name, at its top start corner.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="flow-group-label" :class="cn(graph.groupLabel(), props.class)"><slot /></span>
</template>
