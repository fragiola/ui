"use client";

import {
    type CellValue,
    createPivotTableModel,
    type FieldConfig,
    type PivotTableDocumentJson,
    usePivotTableState,
} from "@fragiola/pivot-table-react";
import { dragAndDrop } from "@fragiola/pivot-table-react/drag-and-drop";
import {
    type ExportItem,
    textOf,
    toTsv,
} from "@fragiola/pivot-table-react/export";
import { useState } from "react";
import { Clickable } from "#/components/atoms/clickable";
import { PivotTable } from "#/components/ui/pivot-table";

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

export default function PivotTableExport() {
    const [model] = useState(() =>
        createPivotTableModel(CONFIG, {
            records: VISITS,
            fields: FIELDS,
            features: [dragAndDrop()],
        }),
    );
    // the selector runs once per state of the model: the text follows it
    const tsv = usePivotTableState(
        (read) => toTsv(read.get("table"), { format, guardFormulas: true }),
        { model },
    );
    return (
        <div className="palette-surface grid w-full gap-4 bg-palette-base text-palette-contrast">
            <PivotTable.Template.Simple
                model={model}
                fields={FIELDS}
                aria-label="Visits by site, page and month"
            />
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">TSV</span>
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigator.clipboard?.writeText(tsv)}
                    >
                        Copy
                    </Clickable.Button>
                </div>
                <pre className="max-h-48 overflow-auto rounded-lg border border-palette-line bg-palette-soft p-3 font-mono text-xs text-palette-contrast">
                    {tsv}
                </pre>
            </div>
        </div>
    );
}
