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

// The last day shown, fixed so the chart reads the same on every visit,
// and the 91 days of visitors the fixtures hold up to it.
const LAST_DAY = Date.UTC(2026, 10, 28);
const DAY = 24 * 60 * 60 * 1000;
const SPAN = 90;
const dayLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

/** A calendar date, with no time zone (the Range Calendar's value). */
export type PlainDate = { year: number; month: number; day: number };
export type DateRange = { start: PlainDate; end: PlainDate };

const toPlain = (time: number): PlainDate => {
    const date = new Date(time);
    return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
    };
};
const fromPlain = (date: PlainDate) =>
    Date.UTC(date.year, date.month - 1, date.day);

/** The first and the last day a custom range may cover. */
export const FIRST_DATE = toPlain(LAST_DAY - SPAN * DAY);
export const LAST_DATE = toPlain(LAST_DAY);

/** A date in words, the month short: Nov 28. */
export const formatDay = (date: PlainDate) => dayLabel.format(fromPlain(date));

// A day's visitors, `index` days after the first: a weekly swing over a
// slow climb.
const count = (index: number) =>
    Math.round(
        1400 +
            index * 9 +
            Math.sin(index / 1.1) * 260 +
            Math.cos(index / 7) * 180,
    );

/** The daily visitors from `start` to `end`, oldest first. */
export function visitorsBetween({ start, end }: DateRange): {
    days: string[];
    counts: number[];
} {
    const labels: string[] = [];
    const counts: number[] = [];
    for (let time = fromPlain(start); time <= fromPlain(end); time += DAY) {
        labels.push(dayLabel.format(time));
        counts.push(count(SPAN - Math.round((LAST_DAY - time) / DAY)));
    }
    return { days: labels, counts };
}

/** The last `days` days, up to the last day shown. */
export const lastDays = (days: number): DateRange => ({
    start: toPlain(LAST_DAY - (days - 1) * DAY),
    end: LAST_DATE,
});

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
