<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// AreaLabel — an area's label (give it an `id`, the Area
// `aria-labelledby` it).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="pivot-table-area-label" :class="cn(pivot.areaLabel(), props.class)"><slot /></span>
</template>
