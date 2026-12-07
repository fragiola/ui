<script setup lang="ts">
import { computed, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    formatDate,
    isClosed,
    LAST_DAY,
    type PlainDate,
    type Slot,
    slotsOn,
    TIME_ZONES,
    type TimeZone,
    TODAY,
    timeIn,
} from "#/blocks/scheduling-01/data";
import { Calendar } from "#/ui/calendar";
import { Combobox } from "#/ui/combobox";
import { Field } from "#/ui/field";
import { Listbox } from "#/ui/listbox";

// The first stage: a date in the calendar (from today to 60 days ahead,
// weekends closed), its slots in the chosen time zone (a taken one is
// disabled), and Next once a slot is chosen. The zone is a Combobox: typing
// narrows the cities. Changing the zone rewrites the times, never the slot.
const props = defineProps<{
    date: PlainDate | null;
    slot: Slot | null;
    zone: string;
}>();
const emit = defineEmits<{
    dateChange: [date: PlainDate | null];
    slotChange: [slot: Slot | null];
    zoneChange: [zone: string];
    next: [];
}>();

const id = useId();
const slots = computed(() => (props.date ? slotsOn(props.date) : []));
const zoneValue = computed(
    () => TIME_ZONES.find((option) => option.id === props.zone) ?? null,
);

function changeZone(next: unknown) {
    if (next) emit("zoneChange", (next as TimeZone).id);
}

function changeSlot(value: unknown) {
    emit("slotChange", slots.value.find((s) => s.id === value) ?? null);
}

const itemToStringLabel = (option: unknown) => (option as TimeZone).label;
const isItemEqualToValue = (option: unknown, value: unknown) =>
    (option as TimeZone).id === (value as TimeZone).id;
</script>

<template>
    <Text.Heading
        as="h2"
        data-stage-heading="pick"
        :tabindex="-1"
        class="outline-none"
    >Pick a date and time</Text.Heading>
    <div class="flex flex-col gap-6 @2xl:flex-row">
        <Calendar.Template.Simple
            class="self-center @2xl:self-start"
            :value="props.date"
            :min="TODAY"
            :max="LAST_DAY"
            :is-date-unavailable="isClosed"
            @update:value="(next: PlainDate | null) => emit('dateChange', next)"
        />
        <div class="flex min-w-0 flex-1 flex-col gap-4">
            <Field.Root>
                <Field.Label>Time zone</Field.Label>
                <Combobox.Root
                    :items="TIME_ZONES"
                    :value="zoneValue"
                    :item-to-string-label="itemToStringLabel"
                    :is-item-equal-to-value="isItemEqualToValue"
                    @update:value="changeZone"
                >
                    <Combobox.InputGroup>
                        <Combobox.Input placeholder="Search a city…" />
                        <Combobox.Trigger />
                    </Combobox.InputGroup>
                    <Combobox.Content>
                        <Combobox.List
                            v-slot="{ entry: option }: { entry: TimeZone }"
                            class="max-h-64 overflow-y-auto"
                        >
                            <Combobox.Item :key="option.id" :value="option">{{ option.label }}</Combobox.Item>
                        </Combobox.List>
                        <Combobox.Empty>No city found.</Combobox.Empty>
                    </Combobox.Content>
                </Combobox.Root>
            </Field.Root>
            <Field.Root v-if="props.date">
                <Field.Label :id="`${id}-slots`">{{ formatDate(props.date) }}</Field.Label>
                <Listbox.Root
                    :aria-labelledby="`${id}-slots`"
                    :value="props.slot?.id ?? null"
                    class="max-h-64"
                    @update:value="changeSlot"
                >
                    <Listbox.Item
                        v-for="option in slots"
                        :key="option.id"
                        :value="option.id"
                        :disabled="option.taken"
                    >{{ timeIn(option, props.zone, props.date) }}<span v-if="option.taken" class="ms-auto text-xs">Taken</span></Listbox.Item>
                </Listbox.Root>
            </Field.Root>
            <p v-else class="text-sm text-palette-accent/85">Pick a date to see its times.</p>
            <Clickable.Button
                class="palette-neutral self-end"
                :disabled="!props.slot"
                @click="emit('next')"
            >Next</Clickable.Button>
        </div>
    </div>
</template>
