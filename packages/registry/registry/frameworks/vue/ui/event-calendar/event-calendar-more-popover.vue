<script setup lang="ts">
import { Calendar as CalendarPrimitive, type MoreState } from "@fragiola/calendar-vue";
import type { HTMLAttributes, VNodeChild } from "vue";
import { schedule } from "#/families/schedule";
import { Popover } from "#/ui/popover";
import { cn } from "#/lib/cn";

// MorePopover — a day's "+N more" that opens a Popover of the registry's:
// the More (its label `+N more` unless given a default slot, `{ hiddenCount }`)
// is the Popover's trigger, and the `#content` slot renders what it opens
// from its state — the hidden events' ids and the day (`hiddenOccurrenceIds`,
// `date`), React's `content` function. The Root's `@more-click` still hears
// the press.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

defineSlots<{
    /** the trigger's label, from its state (default `+N more`) */
    default?: (state: MoreState) => VNodeChild;
    /** what the popover shows: the day's hidden events, from its state */
    content?: (state: MoreState) => VNodeChild;
}>();
</script>

<template>
    <CalendarPrimitive.More :class="cn(schedule.more(), props.class)">
        <template #default="state">
            <slot v-bind="state">+{{ state.hiddenCount }} more</slot>
        </template>
        <template #render="{ props: more, state, children }">
            <Popover.Root>
                <Popover.Trigger v-bind="more"><component :is="children" /></Popover.Trigger>
                <Popover.Content :show-close="false" align="start" :class="schedule.morePopover()">
                    <slot name="content" v-bind="state" />
                </Popover.Content>
            </Popover.Root>
        </template>
    </CalendarPrimitive.More>
</template>
