"use client";

import type { EChartsOption } from "echarts";
import { useMemo, useState } from "react";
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
export function VisitorsChart() {
    const [range, setRange] = useState<Range | null>("30d");
    const [custom, setCustom] = useState<DateRange | null>(null);
    const days = RANGES.find((option) => option.value === range)?.days ?? 30;
    const shown = custom
        ? `${formatDay(custom.start)} – ${formatDay(custom.end)}`
        : "";
    const series = useMemo(
        () => visitorsBetween(custom ?? lastDays(days)),
        [custom, days],
    );
    const total = series.counts.reduce((sum, count) => sum + count, 0);
    const option = useMemo<EChartsOption>(
        () => ({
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
                    data: series.counts,
                },
            ],
        }),
        [series],
    );
    return (
        <Card.Root>
            <Card.Header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                    <Card.Title as="h2">Visitors</Card.Title>
                    <Card.Description aria-live="polite">
                        <span className="font-medium text-palette-contrast tabular-nums">
                            {total.toLocaleString("en-US")}
                        </span>{" "}
                        {custom
                            ? `from ${formatDay(custom.start)} to ${formatDay(custom.end)}`
                            : `in the last ${days} days`}
                    </Card.Description>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <SegmentedControl.Root
                        aria-label="Range"
                        value={range}
                        onValueChange={(value) => {
                            if (!value) return;
                            setRange(value as Range);
                            setCustom(null);
                        }}
                    >
                        {RANGES.map((option) => (
                            <SegmentedControl.Item
                                key={option.value}
                                value={option.value}
                            >
                                <SegmentedControl.ItemText>
                                    {option.days} days
                                </SegmentedControl.ItemText>
                            </SegmentedControl.Item>
                        ))}
                    </SegmentedControl.Root>
                    <DateRangePicker.Root
                        value={custom}
                        onValueChange={(next: DateRange | null) => {
                            if (!next) return;
                            setCustom(next);
                            setRange(null);
                        }}
                    >
                        <DateRangePicker.Trigger
                            aria-label={
                                custom ? `Custom range: ${shown}` : undefined
                            }
                            className="w-auto"
                        >
                            {custom ? shown : "Custom range"}
                        </DateRangePicker.Trigger>
                        <DateRangePicker.Content aria-label="Choose a range">
                            <RangeCalendar.Template.Simple
                                min={FIRST_DATE}
                                max={LAST_DATE}
                            />
                        </DateRangePicker.Content>
                    </DateRangePicker.Root>
                </div>
            </Card.Header>
            <Card.Content>
                <Chart
                    className="palette-blue h-64"
                    option={option}
                    categories={series.days}
                />
            </Card.Content>
        </Card.Root>
    );
}
