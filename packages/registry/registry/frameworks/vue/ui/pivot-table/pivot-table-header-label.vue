<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// HeaderLabel — a header cell's content: its Toggle and its label, on one
// line.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="pivot-table-header-label" :class="cn(pivot.headerLabel(), props.class)"><slot /></span>
</template>
