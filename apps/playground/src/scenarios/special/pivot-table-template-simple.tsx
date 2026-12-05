import type {
    FieldConfig,
    PivotTableDocumentJson,
} from "@fragiola/pivot-table-react";
import { PivotTable } from "#/components/ui/pivot-table";

// Template.Simple in its shapes: a sales pivot with two values (laid along
// the columns, a value's header under each year) and a missing country, a
// pivot with no rows and no columns (one grand total cell), the tabular row
// layout (a column per row field), a pivot with every area empty but the
// fields (an empty table, "None" in each area), and a pivot with no
// dragAndDrop() (the fields are no tab stops, no grab cursor).

const SALES = [
    {
        region: "Europe",
        country: "France",
        year: 2024,
        revenue: 1200,
        units: 30,
    },
    { region: "Europe", country: "Spain", year: 2025, revenue: 800, units: 18 },
    { region: "Europe", country: null, year: 2025, revenue: 300, units: 7 },
    {
        region: "Americas",
        country: "Brazil",
        year: 2024,
        revenue: 950,
        units: 22,
    },
    {
        region: "Americas",
        country: "Canada",
        year: 2025,
        revenue: 1100,
        units: 25,
    },
];

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "year", label: "Year" },
    { name: "revenue", label: "Revenue", areas: ["values"] },
    { name: "units", label: "Units", areas: ["values"] },
];

const SHAPES: {
    label: string;
    config: PivotTableDocumentJson;
    still?: true;
}[] = [
    {
        label: "two values, a missing key",
        config: {
            version: 1,
            rows: ["region", "country"],
            cols: ["year"],
            values: [
                { id: "revenue", aggregator: "sum", fields: ["revenue"] },
                { id: "units", aggregator: "average", fields: ["units"] },
            ],
        },
    },
    {
        label: "no rows, no columns",
        config: {
            version: 1,
            values: [{ id: "count", aggregator: "count" }],
        },
    },
    {
        label: "tabular",
        config: {
            version: 1,
            rows: ["region", "country"],
            cols: ["year"],
            values: [
                {
                    id: "share",
                    aggregator: "fractionOfTotal",
                    fields: ["revenue"],
                },
            ],
            rowLayout: "tabular",
        },
    },
    { label: "every area empty", config: { version: 1 } },
    {
        label: "no drag and drop",
        config: {
            version: 1,
            rows: ["region"],
            cols: ["year"],
            values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
        },
        still: true,
    },
];

export default function PivotTableTemplateSimpleScenario() {
    return (
        <div className="flex w-[56rem] max-w-full flex-col gap-10">
            {SHAPES.map(({ label, config, still }) => (
                <section key={label} className="flex flex-col gap-2">
                    <h3 className="text-xs text-palette-accent/85">{label}</h3>
                    <PivotTable.Template.Simple
                        records={SALES}
                        fields={FIELDS}
                        defaultConfig={config}
                        features={still ? [] : undefined}
                        aria-label={label}
                    />
                </section>
            ))}
        </div>
    );
}
