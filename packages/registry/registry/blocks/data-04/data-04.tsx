"use client";

import {
    type CellValue,
    createPivotTableModel,
    type PivotTableModel,
} from "@fragiola/pivot-table-react";
import { dragAndDrop } from "@fragiola/pivot-table-react/drag-and-drop";
import {
    type ExportItem,
    textOf,
    toCsv,
} from "@fragiola/pivot-table-react/export";
import {
    ChartColumnIcon,
    CircleCheckIcon,
    FileDownIcon,
    SlidersHorizontalIcon,
    TableIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { CsvExport } from "#/blocks/data-04/components/csv-export";
import {
    DrillDrawer,
    type Drilled,
} from "#/blocks/data-04/components/drill-drawer";
import {
    FieldList,
    renderPreview,
} from "#/blocks/data-04/components/field-list";
import { ReportChart } from "#/blocks/data-04/components/report-chart";
import { ReportTable } from "#/blocks/data-04/components/report-table";
import { useNarrow } from "#/blocks/data-04/components/use-narrow";
import {
    FIELDS,
    formatValue,
    ORDERS,
    type Order,
    PRESETS,
    valueLabel,
} from "#/blocks/data-04/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { PivotTable } from "#/ui/pivot-table";
import { Select } from "#/ui/select";
import { Toast, type ToastData } from "#/ui/toast";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";

// Data 04 — a sales report on the Pivot Table: a year of orders grouped by
// region, product, channel and quarter, revenue or units in every cell,
// with subtotals, totals and collapsible groups. The field list beside it
// moves a field between the rows, the columns and the values (drag it, or
// Space, the arrows and Enter), sets a value's aggregator and filters a
// field; the preset views set the whole configuration at once. The report
// shows as the table or as a chart of its totals; a cell lists its orders
// in a drawer; "Export CSV" writes the table with the package's export,
// ready to copy, and ends in a toast. Narrower than 56rem the field list
// folds behind a "Fields" button. Everything runs on the fixtures in
// `data.ts`.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Data04({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <SalesReport className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

// The features are fixed for the model's life: declared once.
const FEATURES = [dragAndDrop()];

const PRESET_ITEMS = Object.fromEntries(
    PRESETS.map((preset) => [preset.id, preset.label]),
);

type View = "table" | "chart";
type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// A slot of the CSV: "Total" for a total's header, a value's label for a
// value's header, the raw value otherwise.
function csvText(model: PivotTableModel) {
    const values = model.get("pivot-table-json").values;
    return (value: CellValue, item: ExportItem) => {
        if (item.part === "header-cell") {
            if (item.header.kind === "total") return "Total";
            if (item.header.kind === "value") {
                const found = values.find(
                    (each) => each.id === item.header.valueId,
                );
                return found ? valueLabel(found) : "";
            }
        }
        return textOf(value);
    };
}

function SalesReport({ className }: { className?: string }) {
    const toasts = Toast.useToastManager<ToastData>();
    const [root, narrow] = useNarrow<HTMLDivElement>(896);
    const fieldsId = useId();
    const fieldsHeading = useRef<HTMLHeadingElement>(null);
    const exportHeading = useRef<HTMLHeadingElement>(null);
    const exportButton = useRef<HTMLButtonElement>(null);
    const [model] = useState(() =>
        createPivotTableModel(PRESETS[0]?.config ?? { version: 1 }, {
            records: ORDERS,
            fields: FIELDS,
            features: FEATURES,
        }),
    );
    const [preset, setPreset] = useState(PRESETS[0]?.id ?? "");
    const [view, setView] = useState<View>("table");
    const [fieldsOpen, setFieldsOpen] = useState(false);
    const [exported, setExported] = useState<{
        csv: string;
        lines: number;
    } | null>(null);
    const [drilled, setDrilled] = useState<Drilled | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [side, setSide] = useState<Side>("right");
    // A heading to focus after the next render: the field list opened, or
    // the export shown.
    const [focus, setFocus] = useState<"fields" | "export" | null>(null);
    useEffect(() => {
        if (focus === "fields") fieldsHeading.current?.focus();
        if (focus === "export") exportHeading.current?.focus();
        if (focus) setFocus(null);
    }, [focus]);

    const choose = (id: string) => {
        const found = PRESETS.find((each) => each.id === id);
        if (!found) return;
        setPreset(id);
        model.run("document.set", { document: found.config });
    };

    const exportCsv = () => {
        const csv = toCsv(model.get("table"), {
            format: csvText(model),
            guardFormulas: true,
        });
        const lines = csv.split("\r\n").filter(Boolean).length;
        setExported({ csv, lines });
        setFocus("export");
        toasts.add({
            title: "CSV exported",
            description: `${lines} lines are ready to copy.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    };

    const drill = (row: number, col: number) => {
        const rowLine = model.get("visible-rows")[row];
        const colLine = model.get("visible-cols")[col];
        if (!rowLine || !colLine) return;
        const position = { rowKey: rowLine.key, colKey: colLine.key };
        const values = model.get("pivot-table-json").values;
        const valueId = rowLine.valueId ?? colLine.valueId ?? values[0]?.id;
        const value = values.find((each) => each.id === valueId);
        const cell = model.get("cell-value-by", { row, col });
        setDrilled({
            filter: model.get("cell-filter-by", position) ?? {},
            value: value
                ? `${valueLabel(value)}: ${formatValue(
                      cell?.value ?? null,
                      cell?.kind,
                      value.fields.includes("revenue"),
                  )}`
                : "",
            orders: model.get("cell-records-by", position) as Order[],
        });
        setSide(inlineEnd(root.current));
        setDrawerOpen(true);
    };

    const showFields = !narrow || fieldsOpen;

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex w-full flex-col gap-6 bg-palette-base p-4 text-palette-contrast sm:p-6",
                className,
            )}
        >
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <Text.Heading>Sales report</Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        {ORDERS.length} orders over the last four quarters.
                        Press a cell to list its orders.
                    </p>
                </div>
                <div className="flex w-full flex-wrap items-center gap-2 @md:w-auto">
                    <Select.Root
                        items={PRESET_ITEMS}
                        value={preset}
                        onValueChange={(id) => choose(String(id))}
                    >
                        <Select.Trigger
                            aria-label="View"
                            className="w-full @md:w-48"
                        >
                            <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                            {PRESETS.map((each) => (
                                <Select.Item key={each.id} value={each.id}>
                                    {each.label}
                                </Select.Item>
                            ))}
                        </Select.Content>
                    </Select.Root>
                    <ToggleGroup
                        aria-label="Show as"
                        value={[view]}
                        onValueChange={(next) => {
                            const [chosen] = next;
                            if (chosen) setView(chosen as View);
                        }}
                    >
                        <Toggle value="table" variant="outline">
                            <TableIcon />
                            <span className="sr-only @md:not-sr-only">
                                Table
                            </span>
                        </Toggle>
                        <Toggle value="chart" variant="outline">
                            <ChartColumnIcon />
                            <span className="sr-only @md:not-sr-only">
                                Chart
                            </span>
                        </Toggle>
                    </ToggleGroup>
                    {narrow && (
                        <Clickable.Button
                            variant="outline"
                            aria-expanded={fieldsOpen}
                            aria-controls={fieldsOpen ? fieldsId : undefined}
                            onClick={() => {
                                setFieldsOpen(!fieldsOpen);
                                if (!fieldsOpen) setFocus("fields");
                            }}
                        >
                            <SlidersHorizontalIcon />
                            Fields
                        </Clickable.Button>
                    )}
                    <Clickable.Button
                        ref={exportButton}
                        className="palette-neutral"
                        onClick={exportCsv}
                    >
                        <FileDownIcon />
                        <span>
                            Export
                            <span className="sr-only @md:not-sr-only">
                                {" "}
                                CSV
                            </span>
                        </span>
                    </Clickable.Button>
                </div>
            </header>
            <PivotTable.Root
                model={model}
                className={cn(
                    !narrow &&
                        "grid grid-cols-[16rem_minmax(0,1fr)] items-start gap-6",
                )}
            >
                {showFields && (
                    <FieldList
                        id={fieldsId}
                        headingRef={fieldsHeading}
                        className={cn(
                            narrow && foundation.panel({ class: "p-3" }),
                        )}
                    />
                )}
                <section aria-label="Report" className="min-w-0">
                    {view === "table" ? (
                        <ReportTable
                            label="Sales by the report's fields"
                            onDrill={drill}
                        />
                    ) : (
                        <ReportChart model={model} />
                    )}
                </section>
                <PivotTable.DragPreview render={renderPreview} />
            </PivotTable.Root>
            {exported && (
                <CsvExport
                    csv={exported.csv}
                    lines={exported.lines}
                    headingRef={exportHeading}
                    onDismiss={() => {
                        setExported(null);
                        exportButton.current?.focus();
                    }}
                />
            )}
            <DrillDrawer
                drilled={drilled}
                open={drawerOpen}
                side={side}
                onOpenChange={setDrawerOpen}
            />
        </div>
    );
}
