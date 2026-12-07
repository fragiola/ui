import { Component, signal } from "@angular/core";
import {
    type FieldConfig,
    injectPivotTableRef,
    type PivotTableDocumentJson,
    type RowLayout,
} from "@fragiola/pivot-table-angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { PIVOT_TABLE } from "#/components/ui/pivot-table";
import { SEGMENTED_CONTROL } from "#/components/ui/segmented-control";

// Subtotals and collapsing: units by region, country and channel. Every
// region and country is a group with its own line — its subtotal, in
// medium weight — and a chevron that collapses it (or Enter on its header);
// the grand total closes the table in bold on soft. Europe starts
// collapsed, from the document. The toolbar runs the model's commands from
// outside the table, through the ref the template forwards to its Root:
// expand or collapse every group, and the row layout — one indented tree
// column (compact) or a column per field (tabular).

type Sale = {
    region: string;
    country: string;
    channel: string;
    quarter: string;
    units: number;
};

const COUNTRIES = [
    ["Europe", "France"],
    ["Europe", "Germany"],
    ["Americas", "Brazil"],
    ["Americas", "Canada"],
    ["Asia", "Japan"],
    ["Asia", "Korea"],
] as const;

const SALES: Sale[] = COUNTRIES.flatMap(([region, country], c) =>
    ["Q1", "Q2", "Q3", "Q4"].flatMap((quarter, q) =>
        ["Online", "Retail"].map((channel, h) => ({
            region,
            country,
            channel,
            quarter,
            units: 40 + ((c * 13 + q * 29 + h * 17) % 11) * 9,
        })),
    ),
);

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "channel", label: "Channel" },
    { name: "quarter", label: "Quarter" },
    { name: "units", label: "Units", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country", "channel"],
    cols: ["quarter"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
    collapsed: { rows: [["Europe"]] },
};

@Component({
    selector: "example-pivot-table-subtotals",
    imports: [CLICKABLE, PIVOT_TABLE, SEGMENTED_CONTROL],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-2">
                <button fuiClickableButton variant="outline" size="sm" (click)="run('groups.expand-all')">
                    Expand all
                </button>
                <button fuiClickableButton variant="outline" size="sm" (click)="run('groups.collapse-all')">
                    Collapse all
                </button>
                <div fuiSegmentedControlRoot aria-label="Row layout" class="ms-auto" [value]="layout()"
                    (valueChange)="setLayout($event)">
                    <button fuiSegmentedControlItem value="compact">
                        <span fuiSegmentedControlItemText>Compact</span>
                    </button>
                    <button fuiSegmentedControlItem value="tabular">
                        <span fuiSegmentedControlItemText>Tabular</span>
                    </button>
                </div>
            </div>
            <div fuiPivotTableTemplateSimple [records]="sales" [fields]="fields" [defaultConfig]="config"
                [pivotTableRef]="table" aria-label="Units by region, country and channel"></div>
        </div>
    `,
})
export default class PivotTableSubtotals {
    protected readonly sales = SALES;
    protected readonly fields = FIELDS;
    protected readonly config = CONFIG;
    protected readonly table = injectPivotTableRef();
    protected readonly layout = signal<RowLayout>("compact");

    protected run(command: "groups.expand-all" | "groups.collapse-all"): void {
        this.table.current?.model.run(command, { axis: "rows" });
    }

    protected setLayout(next: unknown): void {
        if (next !== "compact" && next !== "tabular") return;
        this.layout.set(next);
        this.table.current?.model.run("layout.set", { rowLayout: next });
    }
}
