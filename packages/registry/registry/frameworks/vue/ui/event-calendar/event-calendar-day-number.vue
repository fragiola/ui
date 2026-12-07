<script setup lang="ts">
import type { DayCell } from "@fragiola/calendar-vue";
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// DayNumber — a day's number (`day.date`'s day of the month unless given a
// slot): today's is `current` — the foundation's `data-active`, as the date
// picker's item — and a day outside the month secondary.
const props = defineProps<{
    /** the day, from Week's or Days' slot */
    day: DayCell;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <span
        data-slot="event-calendar-day-number"
        :data-active="props.day.today ? '' : undefined"
        :class="cn(schedule.dayNumber(), props.class)"
    ><slot>{{ Number(props.day.date.slice(8)) }}</slot></span>
</template>
