<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// A header cell's label: its title and, after it, the sort indicator.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="data-grid-header-label" :class="cn(sheet.headerLabel(), props.class)"><slot /></span>
</template>
