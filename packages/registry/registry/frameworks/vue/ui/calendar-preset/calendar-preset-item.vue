<script setup lang="ts">
import {
    CalendarPreset as CalendarPresetPrimitive,
    type CalendarPresetValue,
} from "@fragiola/primitives-vue/calendar-preset";
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Item — one preset (`calendar.preset`): a ghost row whose value is the
// calendar's is `selected` (the primitive's `data-selected`). Its `value`
// is a date, a range, or a function of today returning one.
const props = defineProps<{
    value: CalendarPresetValue;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <CalendarPresetPrimitive data-slot="calendar-preset" :value="props.value" :class="cn(calendar.preset(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CalendarPresetPrimitive>
</template>
