"use client";

import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "#/atoms/badge";
import { STATS, type Stat } from "#/blocks/dashboard-01/data";
import { Card } from "#/ui/card";

// The period at a glance: one card per stat, its value and a badge with the
// trend. Whether a change is good is the stat's own (fewer refunds is), so
// the badge says the direction in its icon and its words, and its colour
// says whether it is good news: green, or danger.
export function StatCards() {
    return (
        <ul
            aria-label="This month"
            className="grid gap-4 @lg:grid-cols-2 @5xl:grid-cols-4"
        >
            {STATS.map((stat) => (
                <li key={stat.label}>
                    <StatCard stat={stat} />
                </li>
            ))}
        </ul>
    );
}

// A lower refund total is good news; for every other stat, higher is.
const good = (stat: Stat) =>
    stat.label === "Refunds" ? stat.change < 0 : stat.change > 0;

function StatCard({ stat }: { stat: Stat }) {
    const up = stat.change > 0;
    const Icon = up ? TrendingUpIcon : TrendingDownIcon;
    return (
        <Card.Root className="h-full">
            <Card.Header>
                <Card.Title as="h2" className="text-sm font-medium">
                    {stat.label}
                </Card.Title>
                <p className="text-2xl font-semibold tabular-nums">
                    {stat.value}
                </p>
                <Card.Action>
                    <Badge
                        variant="outline"
                        className={
                            good(stat) ? "palette-green" : "palette-danger"
                        }
                    >
                        <Icon aria-hidden="true" className="me-1" />
                        <span className="sr-only">{up ? "Up" : "Down"} </span>
                        {Math.abs(stat.change)}%
                    </Badge>
                </Card.Action>
            </Card.Header>
            <Card.Footer className="text-sm text-palette-accent/85">
                {stat.hint}
            </Card.Footer>
        </Card.Root>
    );
}
