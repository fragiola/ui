"use client";

import type { EChartsOption } from "echarts";
import { useMemo } from "react";
import { METRICS, type Metric, WEEK } from "#/blocks/dashboard-02/data";
import { Card } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { Tabs } from "#/ui/tabs";

// The week's throughput, latency and errors, one tab each: the arrows move
// between the tabs and the panel shows that metric's chart and what it
// measures. Only the shown chart is drawn.
export function MetricTabs() {
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">This week</Card.Title>
                <Card.Description>
                    How the platform answered, day by day.
                </Card.Description>
            </Card.Header>
            <Card.Content>
                <Tabs.Root defaultValue={METRICS[0]?.id}>
                    <Tabs.List aria-label="Metric">
                        {METRICS.map((metric) => (
                            <Tabs.Tab key={metric.id} value={metric.id}>
                                {metric.label}
                            </Tabs.Tab>
                        ))}
                        <Tabs.Indicator />
                    </Tabs.List>
                    {METRICS.map((metric) => (
                        <Tabs.Panel key={metric.id} value={metric.id}>
                            <MetricChart metric={metric} />
                        </Tabs.Panel>
                    ))}
                </Tabs.Root>
            </Card.Content>
        </Card.Root>
    );
}

function MetricChart({ metric }: { metric: Metric }) {
    const option = useMemo<EChartsOption>(
        () => ({
            tooltip: { trigger: "axis" },
            legend: { bottom: 0 },
            grid: { left: 44, right: 12, top: 12, bottom: 48 },
            series: metric.series.map((series) => ({
                name: series.name,
                type: metric.kind,
                smooth: metric.kind === "line",
                data: series.data,
            })),
        }),
        [metric],
    );
    return (
        <figure className="flex flex-col gap-2 pt-4">
            <Chart
                className="palette-blue h-64"
                option={option}
                categories={WEEK}
            />
            <figcaption className="text-xs text-palette-accent/85">
                {metric.caption}
            </figcaption>
        </figure>
    );
}
