import type {
    FieldConfig,
    PivotTableDocumentJson,
} from "@fragiola/pivot-table-react";
import { PivotTable } from "#/components/ui/pivot-table";

// Pivot Table's panel: revenue by region and country down the rows, by
// year across the columns, under the field list. The table keeps its
// frame, which sets it apart from the areas above it; the panel scrolls
// the whole when a field makes it taller.

type Sale = {
    region: string;
    country: string;
    channel: string;
    year: number;
    revenue: number;
    units: number;
};

const COUNTRIES = [
    ["Europe", "France"],
    ["Europe", "Germany"],
    ["Americas", "Brazil"],
    ["Americas", "Canada"],
    ["Asia", "Japan"],
] as const;

const SALES: Sale[] = COUNTRIES.flatMap(([region, country], c) =>
    [2023, 2024, 2025].flatMap((year, y) =>
        ["Online", "Retail"].map((channel, h) => ({
            region,
            country,
            channel,
            year,
            revenue: 800 + ((c * 37 + y * 53 + h * 71) % 9) * 145,
            units: 20 + ((c * 11 + y * 7 + h * 5) % 13) * 3,
        })),
    ),
);

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "channel", label: "Channel" },
    { name: "year", label: "Year" },
    { name: "revenue", label: "Revenue", areas: ["values"] },
    { name: "units", label: "Units", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country"],
    cols: ["year"],
    values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
};

export function RevenuePivot() {
    return (
        <div className="h-full overflow-auto p-3">
            <PivotTable.Template.Simple
                records={SALES}
                fields={FIELDS}
                defaultConfig={CONFIG}
                aria-label="Revenue by region and year"
            />
        </div>
    );
}
