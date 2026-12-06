<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// List — a column of presets beside the calendar (`calendar.presets`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="calendar-preset-list" :class="cn(calendar.presets(), props.class)"><slot /></div>
</template>
