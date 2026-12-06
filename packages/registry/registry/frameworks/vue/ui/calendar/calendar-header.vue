<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Header — the heading between the page buttons.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="calendar-header" :class="cn(calendar.header(), props.class)"><slot /></div>
</template>
