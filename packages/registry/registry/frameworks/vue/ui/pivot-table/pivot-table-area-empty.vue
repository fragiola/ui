<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// AreaEmpty — what an empty area says, inside it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="pivot-table-area-empty" :class="cn(pivot.areaEmpty(), props.class)"><slot /></span>
</template>
