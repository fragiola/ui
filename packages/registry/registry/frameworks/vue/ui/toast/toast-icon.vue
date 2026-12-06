<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Icon — the status mark; its palette class (`palette-green`, …) is the
// toast's only colour.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="toast-icon" aria-hidden="true" :class="cn(family.icon(), props.class)"><slot /></span>
</template>
