"use client";

import {
    type PivotTableModel,
    type Scalar,
    usePivotTableState,
} from "@fragiola/pivot-table-react";
import type { EChartsOption } from "echarts";
import { ChartColumnIcon } from "lucide-react";
import { useMemo } from "react";
import { fieldLabel, keyLabel, valueLabel } from "#/blocks/data-04/data";
import { Chart } from "#/ui/chart";
import { Empty } from "#/ui/empty";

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
// reader.
export function ReportChart({ model }: { model: PivotTableModel }) {
    const data = usePivotTableState(chartData, { model });
    const option = useMemo<EChartsOption | null>(() => {
        if (!data) return null;
        const format = compact(data.money);
        return {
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
    }, [data]);
    if (!data || !option) {
        return (
            <Empty.Root className="min-h-72">
                <Empty.Header>
                    <Empty.Icon>
                        <ChartColumnIcon />
                    </Empty.Icon>
                    <Empty.Title as="h2">Nothing to chart</Empty.Title>
                    <Empty.Description>
                        Add a value to the report, such as Revenue.
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        );
    }
    return (
        <figure className="flex min-w-0 flex-col gap-2">
            <figcaption className="text-sm font-medium">
                {data.title}
            </figcaption>
            <Chart
                className="palette-blue h-80"
                option={option}
                categories={data.categories}
            />
        </figure>
    );
}
