<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// DayHeader — the top of a month's day: its DayNumber, then its More.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="event-calendar-day-header" :class="cn(schedule.dayHeader(), props.class)"><slot /></div>
</template>
