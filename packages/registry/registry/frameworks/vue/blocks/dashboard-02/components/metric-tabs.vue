<script setup lang="ts">
import type { EChartsOption } from "echarts";
import { METRICS, type Metric, WEEK } from "#/blocks/dashboard-02/data";
import { Card } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { Tabs } from "#/ui/tabs";

// The week's throughput, latency and errors, one tab each: the arrows move
// between the tabs and the panel shows that metric's chart and what it
// measures. Only the shown chart is drawn.
const options = new Map<string, EChartsOption>(
    METRICS.map((metric: Metric) => [
        metric.id,
        {
            tooltip: { trigger: "axis" },
            legend: { bottom: 0 },
            grid: { left: 44, right: 12, top: 12, bottom: 48 },
            series: metric.series.map((series) => ({
                name: series.name,
                type: metric.kind,
                smooth: metric.kind === "line",
                data: series.data,
            })),
        } as EChartsOption,
    ]),
);
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">This week</Card.Title>
            <Card.Description>How the platform answered, day by day.</Card.Description>
        </Card.Header>
        <Card.Content>
            <Tabs.Root :default-value="METRICS[0]?.id">
                <Tabs.List aria-label="Metric">
                    <Tabs.Tab v-for="metric in METRICS" :key="metric.id" :value="metric.id">{{ metric.label }}</Tabs.Tab>
                    <Tabs.Indicator />
                </Tabs.List>
                <Tabs.Panel v-for="metric in METRICS" :key="metric.id" :value="metric.id">
                    <figure class="flex flex-col gap-2 pt-4">
                        <Chart class="palette-blue h-64" :option="options.get(metric.id) ?? {}" :categories="WEEK" />
                        <figcaption class="text-xs text-palette-accent/85">{{ metric.caption }}</figcaption>
                    </figure>
                </Tabs.Panel>
            </Tabs.Root>
        </Card.Content>
    </Card.Root>
</template>
