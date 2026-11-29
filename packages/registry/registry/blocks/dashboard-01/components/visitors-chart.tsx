"use client";

import type { EChartsOption } from "echarts";
import { useMemo, useState } from "react";
import { RANGES, type Range, visitors } from "#/blocks/dashboard-01/data";
import { Card } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { SegmentedControl } from "#/ui/segmented-control";

// Daily visitors as an area chart, over the range the toggle picks (7, 30
// or 90 days). The total above the chart is a polite live region, so a
// screen reader hears what the new range holds; the chart is a picture of
// it, in palette-blue. On a narrow card the toggle wraps under the title.
export function VisitorsChart() {
    const [range, setRange] = useState<Range>("30d");
    const days = RANGES.find((option) => option.value === range)?.days ?? 30;
    const series = useMemo(() => visitors(days), [days]);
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
                        in the last {days} days
                    </Card.Description>
                </div>
                <SegmentedControl.Root
                    aria-label="Range"
                    value={range}
                    onValueChange={(value) => {
                        if (value) setRange(value as Range);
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
