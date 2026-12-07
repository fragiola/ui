<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Body — the box the SlotRows and the Columns' layer share, inside the
// Scroller: the layer is laid over the rows in it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="event-calendar-body" :class="cn(schedule.body(), props.class)"><slot /></div>
</template>
