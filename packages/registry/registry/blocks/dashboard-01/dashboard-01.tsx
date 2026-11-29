"use client";

import { AppShell } from "#/blocks/application-shell-01/components/app-shell";
import {
    PageHeading,
    PagePlaceholder,
} from "#/blocks/application-shell-01/components/page-placeholder";
import { RecentOrders } from "#/blocks/dashboard-01/components/recent-orders";
import { StatCards } from "#/blocks/dashboard-01/components/stat-cards";
import { VisitorsChart } from "#/blocks/dashboard-01/components/visitors-chart";

// Dashboard 01 — analytics in Application Shell 01: stat cards with their
// trend badges, daily visitors as an area chart with a 7 / 30 / 90-day
// toggle, and the recent orders in a Data Grid that sorts. It is the
// shell's Overview page; the other pages are the shell's placeholders.
// Installing it installs the shell too (`@fragiola/application-shell-01`).
// Everything stacks on a phone, and the grid scrolls inside itself.
//
// The one prop is `className`, the palette channel of the page beside the
// sidebar (`palette-surface-blue`).
export function Dashboard01({ className }: { className?: string }) {
    return (
        <AppShell className={className}>
            {(page) =>
                page.id === "overview" ? (
                    <>
                        <PageHeading page={page} />
                        <StatCards />
                        <VisitorsChart />
                        <RecentOrders />
                    </>
                ) : (
                    <PagePlaceholder page={page} />
                )
            }
        </AppShell>
    );
}
