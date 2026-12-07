import type { Layout } from "@fragiola/grid-layout-angular";

// The block's fixtures: the widgets the catalog offers (their size when
// they land and the smallest a resize reaches), the dashboard a new
// visitor starts with, on a wide grid and on a phone's one column, and
// what each widget shows. No network and no persistence: where the layout
// is saved is the app's call (the docs page has a snippet).

export type WidgetKind = "metric" | "chart" | "tasks" | "note";

export const WIDGETS: Record<
    WidgetKind,
    { title: string; description: string; w: number; h: number }
> = {
    metric: {
        title: "Metric",
        description: "One number and its trend",
        w: 3,
        h: 2,
    },
    chart: {
        title: "Chart",
        description: "Revenue over the week",
        w: 6,
        h: 3,
    },
    tasks: {
        title: "Tasks",
        description: "What is due today",
        w: 3,
        h: 3,
    },
    note: {
        title: "Note",
        description: "A line for the team",
        w: 3,
        h: 2,
    },
};

export const WIDGET_KINDS = Object.keys(WIDGETS) as WidgetKind[];

/** The smallest a widget is resized to, in columns and rows. */
export const MIN_SIZE = { minW: 2, minH: 2 };

/** The grid's breakpoints, of its own width, and their columns. */
export const BREAKPOINTS = { wide: 600, narrow: 0 };
export const COLUMNS = { wide: 12, narrow: 1 };

/** The dashboard a new visitor starts with, by breakpoint. */
export const START_LAYOUTS: Record<keyof typeof BREAKPOINTS, Layout> = {
    wide: [
        { id: "metric-1", x: 0, y: 0, w: 3, h: 2, ...MIN_SIZE },
        { id: "metric-2", x: 3, y: 0, w: 3, h: 2, ...MIN_SIZE },
        { id: "tasks-1", x: 6, y: 0, w: 3, h: 3, ...MIN_SIZE },
        { id: "note-1", x: 9, y: 0, w: 3, h: 2, ...MIN_SIZE },
        { id: "chart-1", x: 0, y: 2, w: 6, h: 3, ...MIN_SIZE },
    ],
    narrow: [
        { id: "metric-1", x: 0, y: 0, w: 1, h: 2, minH: 2 },
        { id: "metric-2", x: 0, y: 2, w: 1, h: 2, minH: 2 },
        { id: "chart-1", x: 0, y: 4, w: 1, h: 3, minH: 2 },
        { id: "tasks-1", x: 0, y: 7, w: 1, h: 3, minH: 2 },
        { id: "note-1", x: 0, y: 10, w: 1, h: 2, minH: 2 },
    ],
};

export const START_KINDS: Record<string, WidgetKind> = {
    "metric-1": "metric",
    "metric-2": "metric",
    "chart-1": "chart",
    "tasks-1": "tasks",
    "note-1": "note",
};

/** What the metric widgets show, in turn. */
export const METRICS = [
    { label: "Revenue today", value: "$48.2k", change: "+12%" },
    { label: "Orders today", value: "1,284", change: "+8%" },
    { label: "Refunds today", value: "23", change: "−4%" },
];

/** The chart's week, one value a day. */
export const WEEK = [
    { day: "Mon", value: 32 },
    { day: "Tue", value: 41 },
    { day: "Wed", value: 38 },
    { day: "Thu", value: 52 },
    { day: "Fri", value: 47 },
    { day: "Sat", value: 61 },
    { day: "Sun", value: 58 },
];

export const TASKS = [
    "Review the refund queue",
    "Approve the weekly payout",
    "Reply to the shipping survey",
];

export const NOTE = "The spring sale starts on Monday. Check the stock first.";
