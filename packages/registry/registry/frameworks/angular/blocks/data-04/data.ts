import type {
    AggregatorKind,
    CellValue,
    FieldConfig,
    PivotTableDocumentJson,
    Scalar,
} from "@fragiola/pivot-table-angular";

// The block's fixtures: a year of orders (region, product, channel,
// quarter, units and revenue), the fields the pivot offers over them, the
// preset views, and the words and number formats of the report. No
// network: the app replaces `ORDERS` with its own request.

export const REGIONS = [
    "North America",
    "Europe",
    "Asia Pacific",
    "Latin America",
] as const;
export const PRODUCTS = [
    "Laptop",
    "Monitor",
    "Keyboard",
    "Headphones",
    "Dock",
] as const;
export const CHANNELS = ["Online", "Retail", "Partners"] as const;

/** The four quarters before the current one, oldest first: `Q3 2025`. */
export const QUARTERS: string[] = (() => {
    const today = new Date();
    let quarter = Math.floor(today.getMonth() / 3);
    let year = today.getFullYear();
    const quarters: string[] = [];
    for (let i = 0; i < 4; i++) {
        quarter -= 1;
        if (quarter < 0) {
            quarter = 3;
            year -= 1;
        }
        quarters.unshift(`Q${quarter + 1} ${year}`);
    }
    return quarters;
})();

export type Order = {
    id: string;
    region: string;
    product: string;
    channel: string;
    quarter: string;
    units: number;
    /** dollars, whole */
    revenue: number;
};

const PRICE: Record<string, number> = {
    Laptop: 1290,
    Monitor: 340,
    Keyboard: 89,
    Headphones: 199,
    Dock: 159,
};

// Two orders per region, product, channel and quarter, of a varied size:
// 480 orders, the same on every run.
export const ORDERS: Order[] = REGIONS.flatMap((region, r) =>
    PRODUCTS.flatMap((product, p) =>
        CHANNELS.flatMap((channel, c) =>
            QUARTERS.flatMap((quarter, q) =>
                [0, 1].map((n) => {
                    const index = ((r * 5 + p) * 3 + c) * 4 + q;
                    const units =
                        2 + ((index * 7 + n * 13 + r * 3 + q * 5) % 23);
                    return {
                        id: `SO-${String(10000 + index * 2 + n)}`,
                        region,
                        product,
                        channel,
                        quarter,
                        units,
                        revenue: Math.round(
                            units *
                                (PRICE[product] ?? 100) *
                                (0.85 + ((index + n) % 7) * 0.05),
                        ),
                    };
                }),
            ),
        ),
    ),
);

/** The pivot's fields, with their labels; the amounts only as values. */
export const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region", order: [...REGIONS] },
    { name: "product", label: "Product" },
    { name: "channel", label: "Channel", order: [...CHANNELS] },
    { name: "quarter", label: "Quarter", order: QUARTERS },
    { name: "revenue", label: "Revenue", areas: ["values"] },
    { name: "units", label: "Units", areas: ["values"] },
    { name: "id", label: "Order", hidden: true },
];

export type Preset = {
    id: string;
    label: string;
    config: PivotTableDocumentJson;
};

export const PRESETS: Preset[] = [
    {
        id: "region-quarter",
        label: "Revenue by region",
        config: {
            version: 1,
            rows: ["region", "product"],
            cols: ["quarter"],
            values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
            collapsed: { rows: REGIONS.slice(1).map((region) => [region]) },
        },
    },
    {
        id: "channel-mix",
        label: "Channel mix",
        config: {
            version: 1,
            rows: ["channel"],
            cols: ["region"],
            values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
        },
    },
    {
        id: "product-units",
        label: "Units by product",
        config: {
            version: 1,
            rows: ["product"],
            cols: ["quarter"],
            values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
        },
    },
];

/** A field's label: its `label`, else its name. */
export const fieldLabel = (name: string) =>
    FIELDS.find((field) => field.name === name)?.label ?? name;

const AGGREGATORS: Record<string, string> = {
    count: "Count",
    countUnique: "Count unique",
    sum: "Sum",
    average: "Average",
    min: "Minimum",
    max: "Maximum",
    fractionOfTotal: "Share of total",
    fractionOfRow: "Share of row",
    fractionOfColumn: "Share of column",
};

/** A value's label: "Sum of Revenue", "Count". */
export function valueLabel(value: {
    readonly aggregator: string;
    readonly fields?: readonly string[];
}): string {
    const name = AGGREGATORS[value.aggregator] ?? value.aggregator;
    const fields = value.fields ?? [];
    return fields.length === 0
        ? name
        : `${name} of ${fields.map(fieldLabel).join(" and ")}`;
}

/** A key's label: the missing bucket's "(blank)", else the key itself. */
export const keyLabel = (key: Scalar | undefined) =>
    key === null || key === undefined ? "(blank)" : String(key);

const MONEY = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});
const NUMBER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const RATIO = new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 1,
});

/**
 * A cell's value in words: dollars for an amount of revenue, a percent for
 * a share, a number otherwise; nothing for no value.
 */
export function formatValue(
    value: CellValue,
    kind: AggregatorKind | undefined,
    money: boolean,
): string {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value)) return value.map(keyLabel).join(", ");
    if (typeof value !== "number") return String(value);
    if (kind === "ratio") return RATIO.format(value);
    if (money && kind !== "count") return MONEY.format(value);
    return NUMBER.format(value);
}

export const money = (value: number) => MONEY.format(value);
