import { Component, computed, input } from "@angular/core";
import type { EChartsOption } from "echarts";
import { METRICS, type Metric, WEEK } from "#/blocks/dashboard-02/data";
import { CARD, CardRoot } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { TABS } from "#/ui/tabs";

// The week's throughput, latency and errors, one tab each: the arrows move
// between the tabs and the panel shows that metric's chart and what it
// measures. Only the shown chart is drawn. The host is the card
// (`<div fuiMetricTabs>`).

/** One metric's chart and caption; the host is the `<figure>`. */
@Component({
    selector: "[fuiMetricChart]",
    imports: [Chart],
    host: { class: "flex flex-col gap-2 pt-4" },
    template: `
        <div fuiChart [class]="chart" [option]="option()" [categories]="week"></div>
        <figcaption [class]="caption">{{ metric().caption }}</figcaption>
    `,
})
class MetricChart {
    protected readonly chart = "palette-blue h-64";
    protected readonly caption = "text-xs text-palette-accent/85";
    readonly metric = input.required<Metric>();
    protected readonly week = WEEK;
    protected readonly option = computed<EChartsOption>(() => {
        const metric = this.metric();
        return {
            tooltip: { trigger: "axis" },
            legend: { bottom: 0 },
            grid: { left: 44, right: 12, top: 12, bottom: 48 },
            series: metric.series.map((series) => ({
                name: series.name,
                type: metric.kind,
                smooth: metric.kind === "line",
                data: series.data,
            })),
        } as EChartsOption;
    });
}

@Component({
    selector: "[fuiMetricTabs]",
    imports: [CARD, TABS, MetricChart],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>This week</h2>
            <p fuiCardDescription>How the platform answered, day by day.</p>
        </div>
        <div fuiCardContent>
            <div fuiTabsRoot [defaultValue]="first">
                <div fuiTabsList aria-label="Metric">
                    @for (metric of metrics; track metric.id) {
                        <button fuiTabsTab [value]="metric.id">{{ metric.label }}</button>
                    }
                    <span fuiTabsIndicator></span>
                </div>
                @for (metric of metrics; track metric.id) {
                    <div fuiTabsPanel [value]="metric.id">
                        <figure fuiMetricChart [metric]="metric"></figure>
                    </div>
                }
            </div>
        </div>
    `,
})
export class MetricTabs {
    protected readonly metrics = METRICS;
    protected readonly first = METRICS[0]?.id;
}
