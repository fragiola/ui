<script setup lang="ts">
import { ref } from "vue";
import { MonthCalendar } from "#/components/ui/month-calendar";

type PlainYearMonth = { year: number; month: number };

const NOW = new Date();
const THIS_MONTH: PlainYearMonth = {
    year: NOW.getFullYear(),
    month: NOW.getMonth() + 1,
};

const LONG = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});

// A billing month in the default look: the months of a year in three
// columns, the chosen one `checked`, this month `current`, the months after
// it disabled (`max`). Then the cells a reader needs: four columns, and a
// month that cannot be chosen (`is-unavailable`, struck through).
const month = ref<PlainYearMonth | null>({
    ...THIS_MONTH,
    month: THIS_MONTH.month === 1 ? 1 : THIS_MONTH.month - 1,
});

const isAugust = (item: PlainYearMonth) => item.month === 8;
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-start gap-8">
            <MonthCalendar.Template.Simple v-model:value="month" :max="THIS_MONTH" />
            <div class="flex max-w-56 flex-col gap-1 pt-1">
                <span class="text-sm font-medium">Invoice</span>
                <p class="text-sm text-palette-accent/85">
                    {{ month ? `Billed for ${LONG.format(new Date(month.year, month.month - 1))}.` : "Choose a month." }}
                </p>
            </div>
        </div>

        <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">columns={4}, isUnavailable</span>
            <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                <MonthCalendar.Template.Simple :columns="4" :is-unavailable="isAugust" />
            </div>
        </div>
    </div>
</template>
