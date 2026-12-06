<script setup lang="ts">
import { Calendar as CalendarPrimitive } from "@fragiola/primitives-vue/calendar";
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Root — the calendar (`calendar.root`). `v-model:value`, `min`, `max`,
// `is-date-unavailable`, `visible-months`, `locale` and the rest fall
// through to Fragiola Primitives' Calendar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CalendarPrimitive.Root data-slot="calendar" :class="cn(calendar.root(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CalendarPrimitive.Root>
</template>
