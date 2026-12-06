<script setup lang="ts">
import { ref } from "vue";
import { Field } from "#/components/ui/field";
import { TimeField } from "#/components/ui/time-field";

type PlainTime = {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
};

// A reminder's time in the default look: hours, minutes and, on the
// locale's 12-hour clock, the day period (type `a` or `p`). Then the clocks
// a reader needs: 24 hours with seconds, and a range of opening hours
// (`min`/`max`) that a later time leaves invalid.
const time = ref<PlainTime | null>({
    hour: 9,
    minute: 30,
    second: 0,
    millisecond: 0,
});

const pad = (value: number) => String(value).padStart(2, "0");
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-xs">
            <Field.Label id="reminder-label">Reminder</Field.Label>
            <Field.Row>
                <TimeField.Root v-model:value="time">
                    <TimeField.Input aria-labelledby="reminder-label" />
                </TimeField.Root>
            </Field.Row>
            <Field.Description>
                {{ time ? `Every day at ${pad(time.hour)}:${pad(time.minute)}.` : "Choose a time." }}
            </Field.Description>
        </Field.Root>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Field.Root class="w-48">
                    <Field.Label id="lap-label">Lap time</Field.Label>
                    <Field.Row>
                        <TimeField.Root
                            :hour-cycle="24"
                            granularity="second"
                            :default-value="{ hour: 0, minute: 4, second: 12, millisecond: 0 }"
                        >
                            <TimeField.Input aria-labelledby="lap-label" />
                        </TimeField.Root>
                    </Field.Row>
                </Field.Root>
                <Field.Root class="w-48">
                    <Field.Label id="pickup-label">Pickup (9–17)</Field.Label>
                    <Field.Row>
                        <TimeField.Root
                            :min="{ hour: 9, minute: 0, second: 0, millisecond: 0 }"
                            :max="{ hour: 17, minute: 0, second: 0, millisecond: 0 }"
                            :default-value="{ hour: 19, minute: 15, second: 0, millisecond: 0 }"
                        >
                            <TimeField.Input aria-labelledby="pickup-label" />
                        </TimeField.Root>
                    </Field.Row>
                </Field.Root>
            </div>
        </div>
    </div>
</template>
