"use client";

import { Badge } from "#/atoms/badge";
import { Text } from "#/atoms/text";
import { ActivityFeed } from "#/blocks/dashboard-02/components/activity-feed";
import { MetricTabs } from "#/blocks/dashboard-02/components/metric-tabs";
import {
    ServiceLoad,
    SprintGoals,
} from "#/blocks/dashboard-02/components/service-load";
import { TeamTable } from "#/blocks/dashboard-02/components/team-table";
import { cn } from "#/lib/cn";

// Dashboard 02 — operations at a glance: the services' load as meters, the
// sprint's goals as progress bars, tabs over the week's throughput, latency
// and error charts, the activity feed and the team on rotation in a table.
// One column on a phone, two from 48rem, the charts and the feed side by
// side from 64rem; the table scrolls inside itself.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Dashboard02({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                "palette-surface @container min-h-full w-full bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 @3xl:p-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                    <div className="flex flex-col gap-1">
                        <Text.Heading>Operations</Text.Heading>
                        <p className="text-sm text-palette-accent/85">
                            The platform, the sprint and the team, this week.
                        </p>
                    </div>
                    <Badge className="palette-green">
                        All systems operational
                    </Badge>
                </div>
                <div className="grid gap-4 @3xl:grid-cols-2 [&>*]:min-w-0">
                    <ServiceLoad />
                    <SprintGoals />
                </div>
                <div className="grid gap-4 @5xl:grid-cols-[2fr_1fr] [&>*]:min-w-0">
                    <MetricTabs />
                    <ActivityFeed />
                </div>
                <TeamTable />
            </main>
        </div>
    );
}
