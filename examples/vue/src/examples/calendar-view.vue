<script setup lang="ts">
import { ref } from "vue";
import { Calendar } from "#/components/ui/calendar";
import { CalendarView } from "#/components/ui/calendar-view";

type PlainDate = { year: number; month: number; day: number };

const LONG = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

function format(date: PlainDate): string {
    return LONG.format(new Date(date.year, date.month - 1, date.day));
}

// A birth date, decades away from today: the heading is a button that goes
// up to the months, then to the years; a year goes back down to its months,
// a month to its days, and the date is chosen in the day grid. Then the year
// view on its own, where a page of years starts.
const date = ref<PlainDate | null>(null);
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-start gap-8">
            <Calendar.Root v-model:value="date" :max="{ year: 2010, month: 12, day: 31 }">
                <CalendarView.Template.Simple />
            </Calendar.Root>
            <div class="flex max-w-56 flex-col gap-1 pt-1">
                <span class="text-sm font-medium">Birth date</span>
                <p class="text-sm text-palette-accent/85">
                    {{ date ? format(date) : "Press the heading to choose a year first." }}
                </p>
            </div>
        </div>

        <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">defaultView="year"</span>
            <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                <Calendar.Root>
                    <CalendarView.Template.Simple default-view="year" />
                </Calendar.Root>
            </div>
        </div>
    </div>
</template>
