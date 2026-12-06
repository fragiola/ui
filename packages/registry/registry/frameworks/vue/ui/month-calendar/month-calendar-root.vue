<script setup lang="ts">
import { MonthCalendar as MonthCalendarPrimitive } from "@fragiola/primitives-vue/month-calendar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { calendarParts } from "#/ui/calendar";

// Root — the calendar's frame, Calendar's (`calendarParts.rootClass`).
// `v-model:value`, `columns` and the calendar's options fall through to
// Fragiola Primitives' MonthCalendar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MonthCalendarPrimitive.Root data-slot="month-calendar" :class="cn(calendarParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MonthCalendarPrimitive.Root>
</template>
