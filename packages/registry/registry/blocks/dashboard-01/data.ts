// The dashboard's fixtures: this month's stats against last month, the
// daily visitors behind the chart, and the latest orders. Made up and
// deterministic (no clock, no randomness), so every render shows the same
// numbers. The app replaces them with its own queries.

export type Stat = {
    label: string;
    value: string;
    /** The change against the previous period, in percent. */
    change: number;
    hint: string;
};

export const STATS: Stat[] = [
    {
        label: "Revenue",
        value: "$48,295",
        change: 12.4,
        hint: "Against last month",
    },
    {
        label: "Orders",
        value: "1,284",
        change: 4.1,
        hint: "Against last month",
    },
    {
        label: "Conversion",
        value: "3.2%",
        change: -0.6,
        hint: "Visits that ended in an order",
    },
    {
        label: "Refunds",
        value: "$1,120",
        change: -8.3,
        hint: "Fewer than last month",
    },
];

export type Range = "7d" | "30d" | "90d";

export const RANGES: { value: Range; days: number }[] = [
    { value: "7d", days: 7 },
    { value: "30d", days: 30 },
    { value: "90d", days: 90 },
];

// The last day shown, fixed so the chart reads the same on every visit.
const LAST_DAY = Date.UTC(2026, 10, 28);
const DAY = 24 * 60 * 60 * 1000;
const dayLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

/** The daily visitors of the last `days` days, oldest first. */
export function visitors(days: number): { days: string[]; counts: number[] } {
    const labels: string[] = [];
    const counts: number[] = [];
    for (let back = days - 1; back >= 0; back--) {
        const index = 90 - back;
        labels.push(dayLabel.format(LAST_DAY - back * DAY));
        // a weekly swing over a slow climb
        counts.push(
            Math.round(
                1400 +
                    index * 9 +
                    Math.sin(index / 1.1) * 260 +
                    Math.cos(index / 7) * 180,
            ),
        );
    }
    return { days: labels, counts };
}

export type OrderStatus = "Paid" | "Pending" | "Refunded";

export type Order = {
    id: number;
    customer: string;
    status: OrderStatus;
    total: number;
    date: string;
};

const CUSTOMERS = [
    "Olivia Martin",
    "Jackson Lee",
    "Isabella Nguyen",
    "William Kim",
    "Sofia Davis",
    "Mateo Rossi",
];
const STATUSES: OrderStatus[] = ["Paid", "Pending", "Paid", "Refunded"];

export const ORDERS: Order[] = Array.from({ length: 40 }, (_, i) => ({
    id: 3210 - i,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length] ?? "",
    status: STATUSES[(i * 3) % STATUSES.length] ?? "Paid",
    total: 24 + ((i * 397) % 980),
    date: dayLabel.format(LAST_DAY - Math.floor(i / 3) * DAY),
}));

export const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});
