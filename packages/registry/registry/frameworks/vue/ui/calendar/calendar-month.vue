<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Month — one visible month: its header and its grid.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="calendar-month" :class="cn(calendar.month(), props.class)"><slot /></div>
</template>
