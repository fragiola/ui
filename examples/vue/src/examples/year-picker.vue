<script setup lang="ts">
import { ref } from "vue";
import { Field } from "#/components/ui/field";
import { YearCalendar } from "#/components/ui/year-calendar";
import { YearPicker } from "#/components/ui/year-picker";

type Value = { year: number };

// A car's model year: the trigger opens a page of 12 years, a choice sets
// the year and closes the popup. The form submits `2024`.
const value = ref<Value | null>({ year: 2024 });
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-xs">
            <Field.Label id="year-picker-label">Model year</Field.Label>
            <YearPicker.Root v-model:value="value" name="year-picker">
                <YearPicker.Trigger id="year-picker-trigger" aria-labelledby="year-picker-label year-picker-trigger">
                    <template v-if="value">{{ String(value.year) }}</template>
                    <span v-else class="text-palette-accent/85">Pick</span>
                </YearPicker.Trigger>
                <YearPicker.Content aria-label="Choose model year">
                    <YearCalendar.Template.Simple />
                </YearPicker.Content>
            </YearPicker.Root>
        </Field.Root>
    </div>
</template>
