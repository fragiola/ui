<script setup lang="ts">
import { ref } from "vue";
import { DateRangeField } from "#/components/ui/date-range-field";
import { Field } from "#/components/ui/field";

type PlainDate = { year: number; month: number; day: number };
type DateRange = { start: PlainDate; end: PlainDate };

const SHORT = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function format(date: PlainDate): string {
    return SHORT.format(new Date(date.year, date.month - 1, date.day));
}

// A trip in the default look: one row holds both ends, each end named by its
// own Input (`aria-label`), the dash between them hidden from assistive
// technology. A completed start goes on into the end. Then the state a
// reader needs: an end before the start makes the range invalid, every
// segment `palette-danger` by inheritance.
const range = ref<DateRange | null>({
    start: { year: 2027, month: 3, day: 8 },
    end: { year: 2027, month: 3, day: 15 },
});
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-sm">
            <Field.Label id="trip-label">Trip</Field.Label>
            <Field.Row>
                <DateRangeField.Root v-model:value="range" start-name="from" end-name="to">
                    <DateRangeField.Input
                        range="start"
                        id="trip-start"
                        aria-label="Departure"
                        aria-labelledby="trip-label trip-start"
                    />
                    <DateRangeField.Separator />
                    <DateRangeField.Input
                        range="end"
                        id="trip-end"
                        aria-label="Return"
                        aria-labelledby="trip-label trip-end"
                    />
                </DateRangeField.Root>
            </Field.Row>
            <Field.Description>
                {{ range ? `${format(range.start)} to ${format(range.end)}` : "Type the departure, then the return." }}
            </Field.Description>
        </Field.Root>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">invalid: the end before the start</span>
            <Field.Row class="max-w-sm">
                <DateRangeField.Root
                    :default-value="{
                        start: { year: 2027, month: 5, day: 20 },
                        end: { year: 2027, month: 5, day: 12 },
                    }"
                >
                    <DateRangeField.Input range="start" aria-label="Start date" />
                    <DateRangeField.Separator />
                    <DateRangeField.Input range="end" aria-label="End date" />
                </DateRangeField.Root>
            </Field.Row>
        </div>
    </div>
</template>
