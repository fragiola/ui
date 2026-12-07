import { Component } from "@angular/core";
import type { EChartsOption } from "echarts";
import { Chart } from "#/components/ui/chart";

// A dashboard's three charts, in one palette. The chart series are derived
// from --palette-base (global.css: chart-1 IS the palette's colour, the rest
// rotate hue from it), and the Chart reads the tokens from ITS OWN element —
// so the palette class goes on the chart, the same way it goes on a badge or
// a button. Every chart here wears palette-blue; another palette class
// re-colours a chart without touching its option.
//
// Each Chart carries a height. ECharts reads the parent's height, and a
// 100%-height child of a zero-height parent is its classic silent failure.
const lineOption: EChartsOption = {
    title: { text: "Monthly visits", textStyle: { fontSize: 14 } },
    tooltip: { trigger: "axis" },
    legend: { bottom: 0 },
    grid: { left: 40, right: 20, top: 44, bottom: 40 },
    series: [
        {
            name: "Direct",
            type: "line",
            smooth: true,
            data: [320, 332, 301, 334, 390, 330, 320],
        },
        {
            name: "Search",
            type: "line",
            smooth: true,
            data: [120, 132, 101, 134, 90, 230, 210],
        },
        {
            name: "Referral",
            type: "line",
            smooth: true,
            data: [220, 182, 191, 234, 290, 330, 310],
        },
    ],
};

const barOption: EChartsOption = {
    title: { text: "Quarterly revenue", textStyle: { fontSize: 14 } },
    tooltip: { trigger: "axis" },
    legend: { bottom: 0 },
    grid: { left: 40, right: 20, top: 44, bottom: 40 },
    series: [
        { name: "2025", type: "bar", data: [120, 200, 150, 80] },
        { name: "2026", type: "bar", data: [160, 230, 190, 140] },
    ],
};

const pieOption: EChartsOption = {
    title: { text: "Traffic sources", textStyle: { fontSize: 14 } },
    tooltip: { trigger: "item" },
    legend: { bottom: 0 },
    series: [
        {
            type: "pie",
            radius: ["40%", "70%"],
            center: ["50%", "48%"],
            itemStyle: { borderRadius: 4, borderWidth: 2 },
            label: { show: false },
            data: [
                { value: 1048, name: "Direct" },
                { value: 735, name: "Search" },
                { value: 580, name: "Referral" },
                { value: 484, name: "Social" },
            ],
        },
    ],
};

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

@Component({
    selector: "example-chart",
    imports: [Chart],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">line</span>
                <div fuiChart class="palette-blue h-72" [option]="lineOption" [categories]="week"></div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">bar</span>
                <div fuiChart class="palette-blue h-72" [option]="barOption" [categories]="quarters"></div>
            </div>

            <!-- pie (donut) — slices take the categorical slots in order -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">pie (donut)</span>
                <div fuiChart class="palette-blue h-72" [option]="pieOption"></div>
            </div>
        </div>
    `,
})
export default class ChartExample {
    protected readonly lineOption = lineOption;
    protected readonly barOption = barOption;
    protected readonly pieOption = pieOption;
    protected readonly week = WEEK;
    protected readonly quarters = ["Q1", "Q2", "Q3", "Q4"];
}
