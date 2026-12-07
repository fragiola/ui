import { Component } from "@angular/core";
import { LucideTrendingDown, LucideTrendingUp } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { STATS, type Stat } from "#/blocks/dashboard-01/data";
import { CARD } from "#/ui/card";

// A lower refund total is good news; for every other stat, higher is.
const good = (stat: Stat) =>
    stat.label === "Refunds" ? stat.change < 0 : stat.change > 0;

// The period at a glance: one card per stat, its value and a badge with the
// trend. Whether a change is good is the stat's own (fewer refunds is), so
// the badge says the direction in its icon and its words, and its colour
// says whether it is good news: green, or danger. The host is the list
// (`<ul fuiStatCards>`); React's StatCard is drawn in its loop.
@Component({
    selector: "[fuiStatCards]",
    imports: [Badge, CARD, LucideTrendingDown, LucideTrendingUp],
    host: {
        "aria-label": "This month",
        class: "grid gap-4 @lg:grid-cols-2 @5xl:grid-cols-4",
    },
    template: `
        @for (stat of stats; track stat.label) {
            <li>
                <div fuiCardRoot [class]="card">
                    <div fuiCardHeader>
                        <h2 fuiCardTitle [class]="title">{{ stat.label }}</h2>
                        <p [class]="value">{{ stat.value }}</p>
                        <div fuiCardAction>
                            <span fuiBadge variant="outline" [class]="good(stat) ? up : down">
                                @if (stat.change > 0) {
                                    <svg lucideTrendingUp aria-hidden="true" [class]="icon"></svg>
                                } @else {
                                    <svg lucideTrendingDown aria-hidden="true" [class]="icon"></svg>
                                }
                                <span [class]="hidden">{{ (stat.change > 0 ? "Up" : "Down") + " " }}</span>{{ abs(stat.change) }}%</span>
                        </div>
                    </div>
                    <div fuiCardFooter [class]="hint">{{ stat.hint }}</div>
                </div>
            </li>
        }
    `,
})
export class StatCards {
    protected readonly stats = STATS;
    protected readonly good = good;
    protected readonly abs = Math.abs;
    protected readonly card = "h-full";
    protected readonly title = "text-sm font-medium";
    protected readonly value = "text-2xl font-semibold tabular-nums";
    protected readonly up = "palette-green";
    protected readonly down = "palette-danger";
    protected readonly icon = "me-1";
    protected readonly hidden = "sr-only";
    protected readonly hint = "text-sm text-palette-accent/85";
}
