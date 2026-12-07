<script setup lang="ts">
import { useCalendarTitle } from "@fragiola/calendar-vue";
import { computed, type HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Title — the view's title (a month, a week's days) in the calendar's
// locale: the package's title parts as text, unless given a slot.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const parts = useCalendarTitle();
const text = computed(() => parts.value.map((part) => part.value).join(""));
</script>

<template>
    <h2 data-slot="event-calendar-title" aria-live="polite" :class="cn(schedule.title(), props.class)"><slot>{{ text }}</slot></h2>
</template>
