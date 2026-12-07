<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Empty — what an empty list shows (List's `empty`): "No events" unless given
// a slot.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <p data-slot="event-calendar-empty" :class="cn(schedule.empty(), props.class)"><slot>No events</slot></p>
</template>
