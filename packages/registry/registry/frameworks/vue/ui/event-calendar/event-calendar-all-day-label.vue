<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// AllDayLabel — the all-day row's label, in the axis: "All day" unless given
// a slot. Hidden from assistive technology: the row's days are its cells.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="event-calendar-all-day-label" aria-hidden="true" :class="cn(schedule.allDayLabel(), props.class)"><slot>All day</slot></div>
</template>
