<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Months — the visible months side by side.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="calendar-months" :class="cn(calendar.months(), props.class)"><slot /></div>
</template>
