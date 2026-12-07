<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A header cell's name, truncated.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="data-grid-header-title" :class="cn(sheet.headerTitle(), props.class)"><slot /></span>
</template>
