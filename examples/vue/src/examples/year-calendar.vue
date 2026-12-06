<script setup lang="ts">
import { ref } from "vue";
import { YearCalendar } from "#/components/ui/year-calendar";

type PlainYear = { year: number };

const THIS_YEAR = new Date().getFullYear();

// A graduation year in the default look: a page of 12 years (starting at a
// multiple of 12, so paging never shifts the rows), the chosen one
// `checked`, this year `current`, the years after it disabled (`max`).
const year = ref<PlainYear | null>({ year: THIS_YEAR - 4 });
</script>

<template>
    <div class="palette-surface flex w-full flex-wrap items-start gap-8 bg-palette-base text-palette-contrast">
        <YearCalendar.Template.Simple v-model:value="year" :max="{ year: THIS_YEAR }" />
        <div class="flex max-w-56 flex-col gap-1 pt-1">
            <span class="text-sm font-medium">Graduation</span>
            <p class="text-sm text-palette-accent/85">
                {{ year ? `Class of ${year.year}.` : "Choose a year." }}
            </p>
        </div>
    </div>
</template>
