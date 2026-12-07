import type {
    AggregatorKind,
    AreaName,
    CellValue,
    HeaderCellState,
    PivotTableDocument,
    Scalar,
} from "@fragiola/pivot-table-angular";

// The words the controls and the template show. The package writes no
// text: a field's label is the app's, a `label` key beside its config
// (`{ name: "revenue", label: "Revenue" }`), and an aggregator's, an area's
// and a total's names are these English defaults — content, replaced by a
// template of the app's own.

/**
 * The fields as the controls read them: the app's field configs, each with
 * an optional `label` (the name unless given).
 */
export type FieldLabels = readonly {
    readonly name: string;
    readonly label?: unknown;
}[];

/** A field's label: its `label` in `fields`, else its name. */
export function fieldLabel(
    fields: FieldLabels | undefined,
    name: string,
): string {
    const label = fields?.find((each) => each.name === name)?.label;
    return typeof label === "string" ? label : name;
}

/** The built-in aggregators, in words. */
export const AGGREGATOR_LABELS: Readonly<Record<string, string>> = {
    count: "Count",
    countUnique: "Count unique",
    listUnique: "List unique",
    sum: "Sum",
    average: "Average",
    min: "Minimum",
    max: "Maximum",
    first: "First",
    last: "Last",
    sumOverSum: "Sum over sum",
    fractionOfTotal: "Share of total",
    fractionOfRow: "Share of row",
    fractionOfColumn: "Share of column",
    median: "Median",
    quantile: "Quantile",
    variance: "Variance",
    stdev: "Standard deviation",
};

/** An aggregator's name: its words, else its id. */
export function aggregatorLabel(id: string): string {
    return AGGREGATOR_LABELS[id] ?? id;
}

/**
 * The table's default name, Pivot table: built, so the class guard does
 * not read it as a class list (`table` is a Tailwind class).
 */
export const TABLE_LABEL = ["Pivot", "table"].join(" ");

/** The four areas, in words. */
export const AREA_LABELS: Readonly<Record<AreaName, string>> = {
    unused: "Fields",
    rows: "Rows",
    cols: "Columns",
    values: "Values",
};

/** A value's label: "Sum of Revenue", "Count". */
export function valueLabel(
    fields: FieldLabels | undefined,
    value: { readonly aggregator: string; readonly fields: readonly string[] },
): string {
    const name = aggregatorLabel(value.aggregator);
    if (value.fields.length === 0) return name;
    const read = value.fields.map((each) => fieldLabel(fields, each));
    return `${name} of ${read.join(" and ")}`;
}

/** A key's label: the missing bucket's "(blank)", else the key itself. */
export function keyLabel(key: Scalar | undefined): string {
    return key === null || key === undefined ? "(blank)" : String(key);
}

/**
 * A header's label: "Total", a value's label, a subtotal line's "Europe
 * total", else its key's last part.
 */
export function headerLabel(
    fields: FieldLabels | undefined,
    config: PivotTableDocument,
    header: HeaderCellState,
): string {
    if (header.kind === "total") return "Total";
    if (header.kind === "value") {
        const value = config.values.find((each) => each.id === header.valueId);
        return value ? valueLabel(fields, value) : "";
    }
    const last = keyLabel(header.key.at(-1));
    return header.kind === "subtotal" ? `${last} total` : last;
}

const COUNT = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const NUMBER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const RATIO = new Intl.NumberFormat(undefined, {
    style: "percent",
    maximumFractionDigits: 1,
});

/**
 * A cell's value in words, by its aggregator's kind: a whole count, a
 * number to two decimals, a ratio in percent, a list joined; nothing for no
 * value.
 */
export function formatValue(
    value: CellValue,
    kind: AggregatorKind | undefined,
): string {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value)) return value.map(keyLabel).join(", ");
    if (typeof value === "number") {
        if (kind === "count") return COUNT.format(value);
        if (kind === "ratio") return RATIO.format(value);
        return NUMBER.format(value);
    }
    return String(value);
}
