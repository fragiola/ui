import type { EChartsOption } from "echarts";
import Chart from "./chart-view.vue";

// Chart, in Vue (React's: ui/chart.tsx): an ECharts wrapper (vue-echarts)
// that injects the theme's tokens into the option's colours. The chart
// tokens are their own axis beside the palette contract (global.css derives
// chart-1..8 from --palette-base).

export type ChartProps = {
    option: EChartsOption;
    class?: string;
    /** X-axis categories for the convenience shorthand. */
    categories?: string[];
};

export { mergeTheme } from "./merge-theme";
export { Chart };
