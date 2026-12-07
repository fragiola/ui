import { Component } from "@angular/core";
import {
    type CellValue,
    createPivotTableModel,
    type FieldConfig,
    injectPivotTableState,
    type PivotTableDocumentJson,
} from "@fragiola/pivot-table-angular";
import { dragAndDrop } from "@fragiola/pivot-table-angular/drag-and-drop";
import {
    type ExportItem,
    textOf,
    toTsv,
} from "@fragiola/pivot-table-angular/export";
import { CLICKABLE } from "#/components/atoms/clickable";
import { PIVOT_TABLE } from "#/components/ui/pivot-table";

// The table as text: the app makes the model, gives it to the template and
// reads the computed table beside it — `toTsv` from the package's export
// entry writes what the table shows (its head over the row headers,
// collapsed groups collapsed; "Total" for the totals, formulas guarded),
// so a change of the field list, a filter or a collapse rewrites it. "Copy" puts it on the clipboard, ready to paste
// into a spreadsheet.

type Visit = {
    site: string;
    page: string;
    device: string;
    month: string;
    visits: number;
};

const PAGES = [
    ["Shop", "Home"],
    ["Shop", "Product"],
    ["Blog", "Article"],
    ["Blog", "Index"],
] as const;

const VISITS: Visit[] = PAGES.flatMap(([site, page], p) =>
    ["Jan", "Feb", "Mar"].flatMap((month, m) =>
        ["Desktop", "Mobile"].map((device, d) => ({
            site,
            page,
            device,
            month,
            visits: 120 + ((p * 23 + m * 37 + d * 41) % 12) * 35,
        })),
    ),
);

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "site", label: "Site" },
    { name: "page", label: "Page" },
    { name: "device", label: "Device" },
    { name: "month", label: "Month", order: ["Jan", "Feb", "Mar"] },
    { name: "visits", label: "Visits", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["site", "page"],
    cols: ["month"],
    values: [{ id: "visits", aggregator: "sum", fields: ["visits"] }],
};

/** A slot's text: "Total" for a total's header, the raw value otherwise. */
const format = (value: CellValue, item: ExportItem) =>
    item.part === "header-cell" && item.header.kind === "total"
        ? "Total"
        : textOf(value);

@Component({
    selector: "example-pivot-table-export",
    imports: [CLICKABLE, PIVOT_TABLE],
    host: { class: "contents" },
    template: `
        <div class="palette-surface grid w-full gap-4 bg-palette-base text-palette-contrast">
            <div fuiPivotTableTemplateSimple [model]="model" [fields]="fields"
                aria-label="Visits by site, page and month"></div>
            <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-medium">TSV</span>
                    <button fuiClickableButton variant="outline" size="sm" (click)="copy()">Copy</button>
                </div>
                <pre class="max-h-48 overflow-auto rounded-lg border border-palette-line bg-palette-soft p-3 font-mono text-xs text-palette-contrast">{{ tsv() }}</pre>
            </div>
        </div>
    `,
})
export default class PivotTableExport {
    protected readonly fields = FIELDS;
    protected readonly model = createPivotTableModel(CONFIG, {
        records: VISITS,
        fields: FIELDS,
        features: [dragAndDrop()],
    });
    // the selector runs once per state of the model: the text follows it
    protected readonly tsv = injectPivotTableState(
        (read) => toTsv(read.get("table"), { format, guardFormulas: true }),
        { model: this.model },
    );

    protected copy(): void {
        navigator.clipboard?.writeText(this.tsv());
    }
}
