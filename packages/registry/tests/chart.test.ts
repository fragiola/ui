import type { EChartsOption } from "echarts";
import { describe, expect, it } from "vitest";
import { mergeTheme as angularMergeTheme } from "../registry/frameworks/angular/ui/chart-merge-theme";
import { mergeTheme as vueMergeTheme } from "../registry/frameworks/vue/ui/chart/merge-theme";
import type { ThemeTokens } from "../registry/hooks/use-theme-tokens";
import { mergeTheme as reactMergeTheme } from "../registry/ui/chart";

// ─── Chart's theme merge ────────────────────────────────────────────────────
// The wrapper only injects colours: whatever shape the option has, it comes
// out with the same shape. ECharts takes one object or an array of them for
// an axis, a title and a legend (two y axes, a title per grid), and an array
// used to be dropped: two y axes became one default axis, the titles and
// legends disappeared.
//
// React's merge (ui/chart.tsx), Vue's (frameworks/vue/ui/chart/
// merge-theme.ts, beside vue-echarts) and Angular's (frameworks/angular/ui/
// chart-merge-theme.ts, beside ngx-echarts) map the tokens alike: every case
// runs on each, and one full option comes out identical from each.

const tokens = {
    categorical: ["c1", "c2", "c3"],
    palette: {
        base: "base",
        soft: "soft",
        line: "line",
        contrast: "contrast",
        accent: "accent",
        ring: "ring",
    },
} as unknown as ThemeTokens;

type Loose = Record<string, unknown>;

const MERGES = {
    React: reactMergeTheme,
    Vue: vueMergeTheme,
    Angular: angularMergeTheme,
};

const styled = {
    axisLine: { lineStyle: { color: "line" } },
    axisTick: { lineStyle: { color: "line" } },
    axisLabel: { color: "accent" },
    splitLine: { lineStyle: { color: "line" } },
};

describe.each(Object.entries(MERGES))("mergeTheme (%s)", (_, mergeTheme) => {
    const merge = (option: Loose, categories?: string[]) =>
        mergeTheme(option as EChartsOption, tokens, { categories }) as Loose;

    it("keeps every y axis of an array and styles each", () => {
        const { yAxis } = merge({
            xAxis: { data: ["a", "b"] },
            yAxis: [
                { name: "Revenue" },
                {
                    name: "Rate",
                    position: "right",
                    axisLabel: { color: "own" },
                },
            ],
        });
        expect(yAxis).toEqual([
            { type: "value", ...styled, name: "Revenue" },
            {
                type: "value",
                ...styled,
                name: "Rate",
                position: "right",
                axisLabel: { color: "own" },
            },
        ]);
    });

    it("keeps every x axis of an array, with the categories shorthand", () => {
        const { xAxis } = merge(
            { xAxis: [{ gridIndex: 0 }, { gridIndex: 1, type: "time" }] },
            ["a", "b"],
        );
        expect(xAxis).toEqual([
            { type: "category", data: ["a", "b"], ...styled, gridIndex: 0 },
            { type: "time", data: ["a", "b"], ...styled, gridIndex: 1 },
        ]);
    });

    it("keeps every title of an array, each in the accent role", () => {
        const { title } = merge({
            title: [
                { text: "One" },
                { text: "Two", textStyle: { color: "own" } },
            ],
        });
        expect(title).toEqual([
            { text: "One", textStyle: { color: "accent", fontWeight: 600 } },
            { text: "Two", textStyle: { color: "own", fontWeight: 600 } },
        ]);
    });

    it("keeps every legend of an array, each in the accent role", () => {
        const { legend } = merge({
            legend: [{ top: 0 }, { bottom: 0, textStyle: { color: "own" } }],
        });
        expect(legend).toEqual([
            { textStyle: { color: "accent" }, top: 0 },
            { textStyle: { color: "own" }, bottom: 0 },
        ]);
    });

    it("styles a single axis, title and legend as before", () => {
        const merged = merge({
            xAxis: { data: ["a"] },
            yAxis: { name: "Total" },
            title: { text: "One" },
            legend: { top: 0 },
        });
        expect(merged.xAxis).toEqual({
            type: "category",
            ...styled,
            data: ["a"],
        });
        expect(merged.yAxis).toEqual({
            type: "value",
            ...styled,
            name: "Total",
        });
        expect(merged.title).toEqual({
            text: "One",
            textStyle: { color: "accent", fontWeight: 600 },
        });
        expect(merged.legend).toEqual({
            textStyle: { color: "accent" },
            top: 0,
        });
    });

    it("gives a cartesian chart the axis it did not write", () => {
        const merged = merge({ series: [{ type: "bar" }] }, ["a", "b"]);
        expect(merged.xAxis).toEqual({
            type: "category",
            data: ["a", "b"],
            ...styled,
        });
        expect(merged.yAxis).toEqual({ type: "value", ...styled });
    });

    it("gives a chart without axes none, and no title or legend", () => {
        const merged = merge({ series: [{ type: "pie" }] });
        expect(merged.xAxis).toBeUndefined();
        expect(merged.yAxis).toBeUndefined();
        expect(merged.title).toBeUndefined();
        expect(merged.legend).toBeUndefined();
    });
});

describe("mergeTheme in every framework", () => {
    it("maps the tokens alike: series, axes, tooltip, text", () => {
        const option = {
            title: { text: "Visits" },
            tooltip: { trigger: "axis" },
            legend: { bottom: 0 },
            series: [
                { type: "line", data: [1, 2] },
                { type: "bar", data: [3, 4], color: "own" },
                { type: "line", data: [5, 6] },
                { type: "line", data: [7, 8] },
                { type: "pie", data: [{ value: 1 }] },
            ],
        } as EChartsOption;
        const react = reactMergeTheme(option, tokens, { categories: ["a"] });
        const vue = vueMergeTheme(option, tokens, { categories: ["a"] });
        const angular = angularMergeTheme(option, tokens, {
            categories: ["a"],
        });
        expect(vue).toEqual(react);
        expect(angular).toEqual(react);
        expect((vue.series as Loose[]).map((s) => s.color)).toEqual([
            "c1",
            "own",
            "c3",
            "c1",
            undefined,
        ]);
        expect(vue.tooltip).toEqual({
            backgroundColor: "soft",
            borderColor: "line",
            textStyle: { color: "accent" },
            trigger: "axis",
        });
    });
});
