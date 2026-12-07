<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ListHeading — a list day's heading, before its ListDay: sticking to the top
// while its events scroll.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <h3 data-slot="event-calendar-list-heading" :class="cn(schedule.listHeading(), props.class)"><slot /></h3>
</template>
