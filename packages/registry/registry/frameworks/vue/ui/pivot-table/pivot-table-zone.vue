<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Zone — an area with its label above it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="pivot-table-zone" :class="cn(pivot.zone(), props.class)"><slot /></div>
</template>
