import { Component } from "@angular/core";
import type {
    FieldConfig,
    PivotTableDocumentJson,
} from "@fragiola/pivot-table-angular";
import { PIVOT_TABLE } from "#/components/ui/pivot-table";

// A pivot table in one line: PivotTable.Template.Simple renders the field
// list — the fields not in use, the rows, the columns and the values, each
// field a chip with its filter, each value a chip with its aggregator — over
// the table: revenue by region and country down the rows, by year across
// the columns, a subtotal for each region and the grand totals. Drag a
// field to another area (or press Space on it, the arrow keys, then Enter)
// and the table regroups. The field's `label` is the app's own key beside
// its config: the package writes no text.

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
    ["Europe", "Spain"],
    ["Americas", "Brazil"],
    ["Americas", "Canada"],
    ["Asia", "Japan"],
] as const;

// Two channels over three years, for each country: a revenue and units
// that vary, the same on every render.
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

@Component({
    selector: "example-pivot-table",
    imports: [PIVOT_TABLE],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiPivotTableTemplateSimple [records]="sales" [fields]="fields" [defaultConfig]="config"
                aria-label="Revenue by region and year"></div>
        </div>
    `,
})
export default class PivotTableExample {
    protected readonly sales = SALES;
    protected readonly fields = FIELDS;
    protected readonly config = CONFIG;
}
