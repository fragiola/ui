<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// EventTitle — an event's title, truncated.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="event-calendar-event-title" :class="cn(schedule.eventTitle(), props.class)"><slot /></span>
</template>
