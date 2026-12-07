import { Component, computed, input } from "@angular/core";
import { Badge } from "#/atoms/badge";
import { TEXT } from "#/atoms/text";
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
// A component on the consumer's element (`<div fuiDashboard02>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiDashboard02]",
    imports: [
        Badge,
        TEXT,
        ActivityFeed,
        MetricTabs,
        ServiceLoad,
        SprintGoals,
        TeamTable,
    ],
    host: { "[class]": "classes()" },
    template: `
        <main [class]="main">
            <div [class]="header">
                <div [class]="heading">
                    <h1 fuiTextHeading>Operations</h1>
                    <p [class]="lead">
                        The platform, the sprint and the team, this week.
                    </p>
                </div>
                <span fuiBadge [class]="status">All systems operational</span>
            </div>
            <div [class]="pair">
                <div fuiServiceLoad></div>
                <div fuiSprintGoals></div>
            </div>
            <div [class]="split">
                <div fuiMetricTabs></div>
                <div fuiActivityFeed></div>
            </div>
            <div fuiTeamTable></div>
        </main>
    `,
})
export class Dashboard02 {
    protected readonly main =
        "mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 @3xl:p-6";
    protected readonly header =
        "flex flex-wrap items-end justify-between gap-2";
    protected readonly heading = "flex flex-col gap-1";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly status = "palette-green";
    protected readonly pair = "grid gap-4 @3xl:grid-cols-2 [&>*]:min-w-0";
    protected readonly split =
        "grid gap-4 @5xl:grid-cols-[2fr_1fr] [&>*]:min-w-0";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container min-h-full w-full bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
}
