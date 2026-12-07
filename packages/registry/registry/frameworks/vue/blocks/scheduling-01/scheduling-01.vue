<script setup lang="ts">
import { type HTMLAttributes, ref, watch } from "vue";
import Confirmation from "#/blocks/scheduling-01/components/confirmation.vue";
import DetailsForm from "#/blocks/scheduling-01/components/details-form.vue";
import MeetingSummary from "#/blocks/scheduling-01/components/meeting-summary.vue";
import SlotPicker from "#/blocks/scheduling-01/components/slot-picker.vue";
import {
    DEFAULT_ZONE,
    type Guest,
    NO_GUEST,
    type PlainDate,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";

type Stage = "pick" | "details" | "done";

// Scheduling 01 — booking a meeting: the meeting beside a calendar (the
// next 60 days, weekends closed), the chosen date's time slots in the time
// zone the guest picks (some taken), then a details form (validated) and a
// confirmation that sums it up. Each stage puts the focus on its heading.
// On the fixtures in `data.ts`. Mount it in the app's booking route; it
// scrolls with the page. Narrower than 56rem the meeting goes above the
// calendar, and narrower than 42rem the slots go below it.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const stage = ref<Stage>("pick");
const date = ref<PlainDate | null>(null);
const slot = ref<Slot | null>(null);
const zone = ref(DEFAULT_ZONE);
const guest = ref<Guest>(NO_GUEST);

// The heading the focus goes to once the stage changed (not on mount).
const root = ref<HTMLDivElement>();
watch(
    stage,
    (current) => {
        root.value
            ?.querySelector<HTMLElement>(`[data-stage-heading="${current}"]`)
            ?.focus();
    },
    { flush: "post" },
);
const go = (next: Stage) => {
    stage.value = next;
};

function changeDate(next: PlainDate | null) {
    date.value = next;
    slot.value = null;
}

function restart() {
    date.value = null;
    slot.value = null;
    guest.value = NO_GUEST;
    go("pick");
}
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10',
                props.class,
            )
        "
    >
        <Card.Root class="w-full max-w-5xl py-0">
            <div class="flex flex-col @4xl:flex-row">
                <MeetingSummary
                    :date="date"
                    :slot="stage === 'pick' ? null : slot"
                    :zone="zone"
                />
                <div class="flex min-w-0 flex-1 flex-col gap-6 p-6">
                    <SlotPicker
                        v-if="stage === 'pick'"
                        :date="date"
                        :slot="slot"
                        :zone="zone"
                        @date-change="changeDate"
                        @slot-change="(next) => (slot = next)"
                        @zone-change="(next) => (zone = next)"
                        @next="go('details')"
                    />
                    <DetailsForm
                        v-if="stage === 'details' && slot"
                        :guest="guest"
                        :slot="slot"
                        @change="(next) => (guest = next)"
                        @back="go('pick')"
                        @booked="go('done')"
                    />
                    <Confirmation
                        v-if="stage === 'done' && slot"
                        :guest="guest"
                        :slot="slot"
                        :zone="zone"
                        @restart="restart"
                    />
                </div>
            </div>
        </Card.Root>
    </div>
</template>
