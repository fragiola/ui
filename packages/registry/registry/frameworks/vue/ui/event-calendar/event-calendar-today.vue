<script setup lang="ts">
import { type AsProp, Calendar as CalendarPrimitive } from "@fragiola/calendar-vue";
import { Clickable } from "#/atoms/clickable";

// Today — goes to the range of today. "Today" unless given a slot. An
// outline Clickable (small) unless given `as` or the `#render` slot; its
// `variant` and `size` fall through to it, as overrides.
const props = defineProps<{ as?: AsProp }>();
</script>

<template>
    <CalendarPrimitive.Today
        v-bind="props.as || $slots.render ? {} : { variant: 'outline', size: 'sm' }"
        :as="props.as ?? Clickable.Button"
    >
        <template #default="state">
            <slot v-bind="state">Today</slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </CalendarPrimitive.Today>
</template>
