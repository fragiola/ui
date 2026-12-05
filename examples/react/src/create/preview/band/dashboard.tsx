import type { Layout } from "@fragiola/grid-layout-react";
import { GridLayout } from "#/components/ui/grid-layout";

// Grid Layout's panel: a dashboard of five cards to drag and resize.

const TILES: Layout = [
    { id: "revenue", x: 0, y: 0, w: 4, h: 2 },
    { id: "orders", x: 4, y: 0, w: 4, h: 2 },
    { id: "uptime", x: 8, y: 0, w: 4, h: 2 },
    { id: "traffic", x: 0, y: 2, w: 8, h: 3 },
    { id: "notes", x: 8, y: 2, w: 4, h: 3 },
];
const WIDGETS: Record<string, [string, string, string]> = {
    revenue: ["Revenue", "$48.2k", "+12% this week"],
    orders: ["Orders", "1,284", "+4% this week"],
    uptime: ["Uptime", "99.98%", "30 days"],
    traffic: ["Traffic", "312k", "Page views, last 30 days"],
    notes: ["Notes", "3", "Ship the Q3 report."],
};

export function Dashboard() {
    return (
        <GridLayout.Template.Simple
            defaultLayout={TILES}
            rowHeight={66}
            itemTitle={(item) => WIDGETS[item.id]?.[0] ?? item.id}
            aria-label="Dashboard"
            className="w-full"
        >
            {(item) => (
                <div className="flex flex-col gap-1">
                    <span className="text-xl font-semibold tabular-nums">
                        {WIDGETS[item.id]?.[1]}
                    </span>
                    <span className="text-xs text-palette-accent/85">
                        {WIDGETS[item.id]?.[2]}
                    </span>
                </div>
            )}
        </GridLayout.Template.Simple>
    );
}
