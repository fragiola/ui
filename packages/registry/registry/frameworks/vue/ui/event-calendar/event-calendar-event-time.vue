<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// EventTime — an event's time, secondary.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="event-calendar-event-time" :class="cn(schedule.eventTime(), props.class)"><slot /></span>
</template>
