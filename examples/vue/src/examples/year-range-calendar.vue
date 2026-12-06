<script setup lang="ts">
import { ref } from "vue";
import { YearRangeCalendar } from "#/components/ui/year-range-calendar";

type PlainYear = { year: number };
type YearRange = { start: PlainYear; end: PlainYear };

const THIS_YEAR = new Date().getFullYear();

// A chart's span in the default look: two choices make the range, the ends
// `checked`, the years between the Calendar's `soft` band; the years after
// this one are disabled (`max`).
const range = ref<YearRange | null>({
    start: { year: THIS_YEAR - 6 },
    end: { year: THIS_YEAR - 1 },
});
</script>

<template>
    <div class="palette-surface flex w-full flex-wrap items-start gap-8 bg-palette-base text-palette-contrast">
        <YearRangeCalendar.Template.Simple v-model:value="range" :max="{ year: THIS_YEAR }" />
        <div class="flex max-w-56 flex-col gap-1 pt-1">
            <span class="text-sm font-medium">Revenue chart</span>
            <p class="text-sm text-palette-accent/85">
                {{ range ? `From ${range.start.year} to ${range.end.year}.` : "Choose the first year, then the last." }}
            </p>
        </div>
    </div>
</template>
