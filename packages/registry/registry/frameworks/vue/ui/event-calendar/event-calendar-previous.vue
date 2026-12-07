<script setup lang="ts">
import { type AsProp, Calendar as CalendarPrimitive } from "@fragiola/calendar-vue";
import { ChevronLeftIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// Previous — goes to the previous range (a month back in a month
// view, a week in a week view). "Previous" unless named (`aria-label`). Its
// command, and its `disabled` while the model cannot run it (outside
// `validRange`), are the package's. An outline Clickable (square, small)
// unless given `as` or the `#render` slot: its `variant`, `shape` and `size`
// fall through to it, as overrides, and its `class` merges with the
// Clickable's.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CalendarPrimitive.Previous
        aria-label="Previous"
        v-bind="props.as || $slots.render ? {} : { variant: 'outline', shape: 'square', size: 'sm' }"
        :as="props.as ?? Clickable.Button"
        :class="cn(props.class)"
    >
        <template #default="state">
            <slot v-bind="state"><ChevronLeftIcon aria-hidden="true" :class="schedule.chevron()" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </CalendarPrimitive.Previous>
</template>
