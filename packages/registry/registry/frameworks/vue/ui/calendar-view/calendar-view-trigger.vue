<script setup lang="ts">
import { CalendarView as CalendarViewPrimitive } from "@fragiola/primitives-vue/calendar-view";
import { ChevronDownIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// Trigger — the heading as a button (`calendar.viewTrigger`) that goes one
// view up, with a chevron (none in the year view); put the view's Heading in
// it, rendered as a span (`as="span"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CalendarViewPrimitive.Trigger data-slot="calendar-view-trigger" :class="cn(calendar.viewTrigger(), props.class)">
        <slot />
        <ChevronDownIcon aria-hidden="true" class="in-data-[view=year]:hidden" />
    </CalendarViewPrimitive.Trigger>
</template>
