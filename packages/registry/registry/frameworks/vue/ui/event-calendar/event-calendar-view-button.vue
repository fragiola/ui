<script setup lang="ts">
import { type AsProp, Calendar as CalendarPrimitive, type ViewType } from "@fragiola/calendar-vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// ViewButton — shows its view (`view`, with `days` for a `days` view): a
// ghost toggle, `current` while its view is shown. Its label is the app's.
// A ghost Clickable (small) unless given `as` or the `#render` slot; its
// `variant` and `size` fall through to it, as overrides.
const props = defineProps<{
    view: ViewType;
    /** a `days` view's number of days */
    days?: number;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <CalendarPrimitive.ViewButton
        v-bind="props.as || $slots.render ? {} : { variant: 'ghost', size: 'sm' }"
        :view="props.view"
        :days="props.days"
        :as="props.as ?? Clickable.Button"
        :class="cn(schedule.viewButton(), props.class)"
    >
        <template #default="state">
            <slot v-bind="state" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </CalendarPrimitive.ViewButton>
</template>
