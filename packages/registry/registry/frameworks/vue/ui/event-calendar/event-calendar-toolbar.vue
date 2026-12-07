<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Toolbar — the row above the grid: a Title, then the navigation and a
// ViewSwitch.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="event-calendar-toolbar" :class="cn(schedule.toolbar(), props.class)"><slot /></div>
</template>
