import { Component, computed } from "@angular/core";
import {
    injectPivotTableState,
    type PivotTableModel,
    type Scalar,
} from "@fragiola/pivot-table-angular";
import { LucideChartColumn } from "@lucide/angular";
import type { EChartsOption } from "echarts";
import { fieldLabel, keyLabel, valueLabel } from "#/blocks/data-04/data";
import { Chart } from "#/ui/chart";
import { EMPTY } from "#/ui/empty";

type ChartData = {
    title: string;
    categories: string[];
    series: { name: string; data: number[] }[];
    money: boolean;
};

/** The distinct first keys of an axis's lines, in the table's order. */
const firstKeys = (lines: readonly { key: readonly Scalar[] }[]): Scalar[] => [
    ...new Set(lines.flatMap((line) => line.key.slice(0, 1))),
];

// What the chart draws: the first value's totals for each group of the
// first row field, one series per group of the first column field (stacked)
// or the row's total when there is none. Read from the model, so a field
// moved, a filter or a preset redraws it.
function chartData(model: PivotTableModel): ChartData | null {
    const config = model.get("pivot-table-json");
    const value = config.values[0];
    if (!value) return null;
    const rows = config.rows.length ? firstKeys(model.get("visible-rows")) : [];
    const cols = config.cols.length ? firstKeys(model.get("visible-cols")) : [];
    const rowKeys: Scalar[][] = rows.length ? rows.map((key) => [key]) : [[]];
    const colKeys: Scalar[][] = cols.length ? cols.map((key) => [key]) : [[]];
    const amount = (rowKey: Scalar[], colKey: Scalar[]) => {
        const cell = model.get("cell-by", {
            rowKey,
            colKey,
            valueId: value.id,
        });
        return typeof cell?.value === "number" ? cell.value : 0;
    };
    const by = [config.rows[0], config.cols[0]]
        .filter((name) => name !== undefined)
        .map(fieldLabel)
        .join(" and ");
    return {
        title: by ? `${valueLabel(value)} by ${by}` : valueLabel(value),
        categories: rowKeys.map((key) =>
            key.length ? keyLabel(key[0]) : "Total",
        ),
        series: colKeys.map((colKey) => ({
            name: colKey.length ? keyLabel(colKey[0]) : valueLabel(value),
            data: rowKeys.map((rowKey) => amount(rowKey, colKey)),
        })),
        money: value.fields.includes("revenue"),
    };
}

const compact = (money: boolean) => (amount: number) =>
    amount.toLocaleString("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
        ...(money ? { style: "currency", currency: "USD" } : {}),
    });

// The report as a chart: the current pivot's totals as bars, stacked by
// the column field's groups, with a legend once there are several. Its
// title says what it draws; the table holds the same numbers for a screen
// reader. React's `model` prop is the enclosing Root's model here (it is
// always inside it): `injectPivotTableState` reads it. A component that
// renders the figure or the empty state (`contents`).
@Component({
    selector: "[fuiReportChart]",
    imports: [LucideChartColumn, Chart, EMPTY],
    host: { class: "contents" },
    template: `
        @if (chart(); as chart) {
            <figure [class]="figure">
                <figcaption [class]="caption">{{ chart.data.title }}</figcaption>
                <div fuiChart [class]="plot" [option]="chart.option" [categories]="chart.data.categories"></div>
            </figure>
        } @else {
            <div fuiEmptyRoot [class]="empty">
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon><svg lucideChartColumn></svg></span>
                    <h2 fuiEmptyTitle>Nothing to chart</h2>
                    <p fuiEmptyDescription>Add a value to the report, such as Revenue.</p>
                </div>
            </div>
        }
    `,
})
export class ReportChart {
    protected readonly figure = "flex min-w-0 flex-col gap-2";
    protected readonly caption = "text-sm font-medium";
    protected readonly plot = "palette-blue h-80";
    protected readonly empty = "min-h-72";

    readonly #data = injectPivotTableState(chartData);
    protected readonly chart = computed(() => {
        const data = this.#data();
        if (!data) return null;
        const format = compact(data.money);
        const option: EChartsOption = {
            tooltip: {
                trigger: "axis",
                valueFormatter: (amount) => format(Number(amount)),
            },
            legend: data.series.length > 1 ? { top: 0 } : undefined,
            grid: {
                left: 56,
                right: 12,
                top: data.series.length > 1 ? 40 : 12,
                bottom: 28,
            },
            yAxis: { type: "value", axisLabel: { formatter: format } },
            series: data.series.map((series) => ({
                name: series.name,
                type: "bar",
                stack: data.series.length > 1 ? "total" : undefined,
                barMaxWidth: 48,
                data: series.data,
            })),
        };
        return { data, option };
    });
}
