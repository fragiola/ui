import { Component, input } from "@angular/core";
import { AppShell } from "#/blocks/application-shell-01/components/app-shell";
import {
    PageHeading,
    PagePlaceholder,
} from "#/blocks/application-shell-01/components/page-placeholder";
import { RecentOrders } from "#/blocks/dashboard-01/components/recent-orders";
import { StatCards } from "#/blocks/dashboard-01/components/stat-cards";
import { VisitorsChart } from "#/blocks/dashboard-01/components/visitors-chart";
import type { cn } from "#/lib/cn";

// Dashboard 01 — analytics in Application Shell 01: stat cards with their
// trend badges, daily visitors as an area chart with a 7 / 30 / 90-day
// toggle, and the recent orders in a Data Grid that sorts. It is the
// shell's Overview page; the other pages are the shell's placeholders.
// Installing it installs the shell too (`@fragiola/application-shell-01`).
// Everything stacks on a phone, and the grid scrolls inside itself.
//
// A component on the consumer's element (`<div fuiDashboard01>`) that
// renders the shell (`contents`); its one input is `class`, the palette
// channel of the page beside the sidebar (`palette-surface-blue`). The
// shell draws the current page from the template it is given (React's
// `children(page)`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiDashboard01]",
    imports: [
        AppShell,
        PageHeading,
        PagePlaceholder,
        RecentOrders,
        StatCards,
        VisitorsChart,
    ],
    host: { class: "contents" },
    template: `
        <div fuiAppShell [class]="userClass()">
            <ng-template let-page>
                @if (page.id === "overview") {
                    <div fuiPageHeading [page]="page"></div>
                    <ul fuiStatCards></ul>
                    <div fuiVisitorsChart></div>
                    <div fuiRecentOrders></div>
                } @else {
                    <div fuiPagePlaceholder [page]="page"></div>
                }
            </ng-template>
        </div>
    `,
})
export class Dashboard01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
}
