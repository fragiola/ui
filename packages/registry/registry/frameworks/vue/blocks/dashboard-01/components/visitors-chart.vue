<script setup lang="ts">
import type { EChartsOption } from "echarts";
import { computed, ref, shallowRef } from "vue";
import {
    type DateRange,
    FIRST_DATE,
    formatDay,
    LAST_DATE,
    lastDays,
    RANGES,
    type Range,
    visitorsBetween,
} from "#/blocks/dashboard-01/data";
import { Card } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { DateRangePicker } from "#/ui/date-range-picker";
import { RangeCalendar } from "#/ui/range-calendar";
import { SegmentedControl } from "#/ui/segmented-control";

// Daily visitors as an area chart, over the range the toggle picks (7, 30
// or 90 days) or a custom one from the Date Range Picker beside it (any
// days the data holds; the toggle then lets go of its choice). The total
// above the chart is a polite live region, so a screen reader hears what
// the new range holds; the chart is a picture of it, in palette-blue. On a
// narrow card the controls wrap under the title.
const range = ref<Range | null>("30d");
const custom = shallowRef<DateRange | null>(null);
const days = computed(
    () => RANGES.find((option) => option.value === range.value)?.days ?? 30,
);
const shown = computed(() =>
    custom.value
        ? `${formatDay(custom.value.start)} – ${formatDay(custom.value.end)}`
        : "",
);
const series = computed(() =>
    visitorsBetween(custom.value ?? lastDays(days.value)),
);
const total = computed(() =>
    series.value.counts.reduce((sum, count) => sum + count, 0),
);
const option = computed<EChartsOption>(() => ({
    tooltip: { trigger: "axis" },
    grid: { left: 44, right: 12, top: 12, bottom: 28 },
    xAxis: { boundaryGap: false },
    series: [
        {
            name: "Visitors",
            type: "line",
            smooth: true,
            showSymbol: false,
            areaStyle: { opacity: 0.2 },
            data: series.value.counts,
        },
    ],
}));

function chooseRange(value: string | null) {
    if (!value) return;
    range.value = value as Range;
    custom.value = null;
}

function chooseCustom(next: DateRange | null) {
    if (!next) return;
    custom.value = next;
    range.value = null;
}
</script>

<template>
    <Card.Root>
        <Card.Header class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-col gap-1.5">
                <Card.Title as="h2">Visitors</Card.Title>
                <Card.Description aria-live="polite"
                    ><span class="font-medium text-palette-contrast tabular-nums">{{ total.toLocaleString("en-US") }}</span>
                    {{ custom ? `from ${formatDay(custom.start)} to ${formatDay(custom.end)}` : `in the last ${days} days` }}</Card.Description
                >
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <SegmentedControl.Root aria-label="Range" :value="range" @update:value="chooseRange">
                    <SegmentedControl.Item v-for="item in RANGES" :key="item.value" :value="item.value">
                        <SegmentedControl.ItemText>{{ item.days }} days</SegmentedControl.ItemText>
                    </SegmentedControl.Item>
                </SegmentedControl.Root>
                <DateRangePicker.Root :value="custom" @update:value="chooseCustom">
                    <DateRangePicker.Trigger :aria-label="custom ? `Custom range: ${shown}` : undefined" class="w-auto">{{
                        custom ? shown : "Custom range"
                    }}</DateRangePicker.Trigger>
                    <DateRangePicker.Content aria-label="Choose a range">
                        <RangeCalendar.Template.Simple :min="FIRST_DATE" :max="LAST_DATE" />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
            </div>
        </Card.Header>
        <Card.Content>
            <Chart class="palette-blue h-64" :option="option" :categories="series.days" />
        </Card.Content>
    </Card.Root>
</template>
