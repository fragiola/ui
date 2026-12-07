import type { EChartsOption } from "echarts";
import type { ThemeTokens } from "#/hooks/use-theme-tokens";

// The Chart's theme merge, in Angular (React's lives in ui/chart.tsx, beside
// its component; ui/chart.ts re-exports this one). A file of its own, with
// no Angular in it, so tests/chart.test.ts runs it beside React's and Vue's
// without Angular's compiler: it only injects colours, and whatever shape
// the option has (one axis, title or legend, or an array of them) comes out
// with the same shape.

type Loose = Record<string, unknown>;

function asObject(value: unknown): Loose | undefined {
    return value && typeof value === "object" && !Array.isArray(value)
        ? (value as Loose)
        : undefined;
}

// Applies `style` to an option that is one object or an array of them, and
// keeps its shape: ECharts takes either for an axis, a title or a legend.
// Anything else (absent, or not an object) is `undefined`.
function each(
    value: unknown,
    style: (entry: Loose) => Loose,
): Loose | Loose[] | undefined {
    if (Array.isArray(value)) {
        return value.map((entry) => {
            const object = asObject(entry);
            return object ? style(object) : entry;
        });
    }
    const object = asObject(value);
    return object && style(object);
}

/** Injects the tokens into an option's colours (React's ui/chart.tsx says how). */
export function mergeTheme(
    option: EChartsOption,
    tokens: ThemeTokens,
    shorthand: { categories?: string[] },
): EChartsOption {
    const { categorical, palette } = tokens;
    const { categories } = shorthand;

    // Series colours: one categorical slot per series, in order. A series
    // coloured per data item (pie, or `colorBy: "data"`) is left alone so
    // the top-level `color` palette applies slice by slice — a single
    // series colour would paint every slice the same.
    const rawSeries = option.series;
    const seriesList = (
        Array.isArray(rawSeries) ? rawSeries : rawSeries ? [rawSeries] : []
    ) as Loose[];
    const series = seriesList.map((s, i) => {
        const { color, type, colorBy } = s;
        return color || type === "pie" || colorBy === "data"
            ? s
            : { ...s, color: categorical[i % categorical.length] };
    });

    const axisStyle = {
        axisLine: { lineStyle: { color: palette.line } },
        axisTick: { lineStyle: { color: palette.line } },
        axisLabel: { color: palette.accent },
        splitLine: { lineStyle: { color: palette.line } },
    };

    // Axes are injected only for cartesian charts. A pie has none, and
    // handing it a value axis draws an empty grid behind the donut. An
    // option may hold several axes (two y axes, a grid per chart): each
    // entry of the array gets the same defaults and keeps its own values.
    const isCartesian = Boolean(categories || option.xAxis || option.yAxis);
    const xDefaults = {
        type: "category",
        ...(categories ? { data: categories } : {}),
        ...axisStyle,
    };
    const yDefaults = { type: "value", ...axisStyle };
    const xAxis = isCartesian
        ? (each(option.xAxis, (axis) => ({ ...xDefaults, ...axis })) ??
          xDefaults)
        : option.xAxis;
    const yAxis = isCartesian
        ? (each(option.yAxis, (axis) => ({ ...yDefaults, ...axis })) ??
          yDefaults)
        : option.yAxis;

    // A title and a legend may be several too.
    const title = each(option.title, (entry) => {
        const { textStyle } = entry;
        return {
            ...entry,
            textStyle: {
                color: palette.accent,
                fontWeight: 600,
                ...asObject(textStyle),
            },
        };
    });
    const legend = each(option.legend, (entry) => ({
        textStyle: { color: palette.accent },
        ...entry,
    }));

    // Text roles: the chart draws on whatever floor it sits on, which is a
    // foreign background for the chart's own palette — so every label is
    // `accent`, never `contrast` (content on a base YOU painted; in a
    // chromatic scope that is white on white). The tooltip is a soft box:
    // soft + line + accent, the same trio as a soft badge.
    return {
        color: categorical,
        textStyle: { color: palette.accent },
        ...option,
        title,
        legend,
        tooltip: {
            backgroundColor: palette.soft,
            borderColor: palette.line,
            textStyle: { color: palette.accent },
            ...asObject(option.tooltip),
        },
        xAxis,
        yAxis,
        series,
    } as EChartsOption;
}
