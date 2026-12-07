<script setup lang="ts">
import { CalendarIcon, ClockIcon, GlobeIcon, VideoIcon } from "@lucide/vue";
import { computed } from "vue";
import { Text } from "#/atoms/text";
import {
    formatDate,
    HOST,
    type PlainDate,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { Avatar } from "#/ui/avatar";

// The meeting being booked: who with, how long, where, and the date and
// time chosen so far. The block's title is its heading. A column beside the
// booking from 56rem, above it below, divided by a line.
const props = defineProps<{
    date: PlainDate | null;
    slot: Slot | null;
    zone: string;
}>();

const label = computed(
    () => TIME_ZONES.find((z) => z.id === props.zone)?.label ?? props.zone,
);
</script>

<template>
    <aside
        aria-label="Meeting"
        class="flex flex-col gap-4 border-b border-palette-line p-6 @4xl:w-72 @4xl:shrink-0 @4xl:border-e @4xl:border-b-0"
    >
        <div class="flex items-center gap-3">
            <Avatar.Root class="size-10">
                <Avatar.Fallback aria-hidden="true">{{ HOST.initials }}</Avatar.Fallback>
            </Avatar.Root>
            <div class="flex min-w-0 flex-col">
                <span class="font-medium">{{ HOST.name }}</span>
                <span class="text-xs text-palette-accent/85">{{ HOST.role }}</span>
            </div>
        </div>
        <Text.Heading>Book an {{ HOST.meeting.toLowerCase() }}</Text.Heading>
        <ul class="flex flex-col gap-2 text-sm text-palette-accent/85">
            <li class="flex items-center gap-2">
                <ClockIcon aria-hidden="true" class="size-icon shrink-0" />{{ HOST.minutes }} minutes</li>
            <li class="flex items-center gap-2">
                <VideoIcon aria-hidden="true" class="size-icon shrink-0" />{{ HOST.where }}</li>
            <li class="flex items-center gap-2">
                <GlobeIcon aria-hidden="true" class="size-icon shrink-0" />Times in {{ label }}</li>
            <li
                v-if="props.slot || props.date"
                class="flex items-start gap-2 font-medium text-palette-contrast"
            >
                <CalendarIcon aria-hidden="true" class="mt-0.5 size-icon shrink-0" />{{
                    props.slot
                        ? whenIn(props.slot, props.zone)
                        : props.date && formatDate(props.date)
                }}
            </li>
        </ul>
    </aside>
</template>
