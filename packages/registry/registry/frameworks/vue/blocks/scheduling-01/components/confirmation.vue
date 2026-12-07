<script setup lang="ts">
import { CalendarCheckIcon } from "@lucide/vue";
import { computed } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    type Guest,
    HOST,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The last stage: the booking summed up (what, with whom, when in the
// guest's zone, where the invitation goes, their notes), and a way to book
// another time.
const props = defineProps<{ guest: Guest; slot: Slot; zone: string }>();
const emit = defineEmits<{ restart: [] }>();

const rows = computed<[string, string][]>(() => {
    const label =
        TIME_ZONES.find((z) => z.id === props.zone)?.label ?? props.zone;
    const rows: [string, string][] = [
        ["What", `${HOST.meeting}, ${HOST.minutes} minutes`],
        ["With", HOST.name],
        ["When", `${whenIn(props.slot, props.zone)} (${label})`],
        ["Invitation to", props.guest.email.trim()],
    ];
    if (props.guest.notes.trim()) rows.push(["Notes", props.guest.notes.trim()]);
    return rows;
});
</script>

<template>
    <div class="flex flex-col items-center gap-4 py-6 text-center">
        <FeaturedIcon class="palette-green size-12">
            <CalendarCheckIcon />
        </FeaturedIcon>
        <div class="flex flex-col gap-1">
            <Text.Heading
                as="h2"
                data-stage-heading="done"
                :tabindex="-1"
                class="outline-none"
            >You are booked, {{ props.guest.name.trim().split(/\s+/)[0] }}</Text.Heading>
            <p class="text-sm text-palette-accent/85">A calendar invitation is on its way.</p>
        </div>
        <dl class="grid w-full max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm">
            <div v-for="[term, value] in rows" :key="term" class="contents">
                <dt class="text-palette-accent/85">{{ term }}</dt>
                <dd class="min-w-0 break-words font-medium">{{ value }}</dd>
            </div>
        </dl>
        <Clickable.Button variant="outline" @click="emit('restart')">Book another time</Clickable.Button>
    </div>
</template>
