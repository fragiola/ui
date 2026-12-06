<script setup lang="ts">
import { MonthRangeCalendar as MonthRangeCalendarPrimitive } from "@fragiola/primitives-vue/month-range-calendar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { calendarParts } from "#/ui/calendar";

// Root — the calendar's frame, Calendar's (`calendarParts.rootClass`).
// `v-model:value` and the calendar's options fall through to Fragiola
// Primitives' MonthRangeCalendar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MonthRangeCalendarPrimitive.Root data-slot="month-range-calendar" :class="cn(calendarParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MonthRangeCalendarPrimitive.Root>
</template>
