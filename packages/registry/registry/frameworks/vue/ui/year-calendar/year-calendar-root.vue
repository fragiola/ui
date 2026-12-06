<script setup lang="ts">
import { YearCalendar as YearCalendarPrimitive } from "@fragiola/primitives-vue/year-calendar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { calendarParts } from "#/ui/calendar";

// Root — the calendar's frame, Calendar's (`calendarParts.rootClass`).
// `v-model:value` and the calendar's options fall through to Fragiola
// Primitives' YearCalendar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <YearCalendarPrimitive.Root data-slot="year-calendar" :class="cn(calendarParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </YearCalendarPrimitive.Root>
</template>
