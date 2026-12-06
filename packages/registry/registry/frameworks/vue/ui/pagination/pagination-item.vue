<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Item — one entry of the strip.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <li data-slot="pagination-item" :class="cn('list-none', props.class)"><slot /></li>
</template>
