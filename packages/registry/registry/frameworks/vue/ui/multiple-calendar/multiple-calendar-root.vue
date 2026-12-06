<script setup lang="ts">
import { MultipleCalendar as MultipleCalendarPrimitive } from "@fragiola/primitives-vue/multiple-calendar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { calendarParts } from "#/ui/calendar";

// Root — the calendar's frame, Calendar's (`calendarParts.rootClass`). `v-model:value`
// and the calendar's options fall through to Fragiola Primitives' MultipleCalendar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MultipleCalendarPrimitive.Root data-slot="multiple-calendar" :class="cn(calendarParts.rootClass(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MultipleCalendarPrimitive.Root>
</template>
