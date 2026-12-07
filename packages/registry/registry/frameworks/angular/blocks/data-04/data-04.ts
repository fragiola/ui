import {
    afterNextRender,
    Component,
    computed,
    ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    type CellValue,
    createPivotTableModel,
    type PivotTableModel,
} from "@fragiola/pivot-table-angular";
import { dragAndDrop } from "@fragiola/pivot-table-angular/drag-and-drop";
import {
    type ExportItem,
    textOf,
    toCsv,
} from "@fragiola/pivot-table-angular/export";
import {
    LucideChartColumn,
    LucideCircleCheck,
    LucideFileDown,
    LucideSlidersHorizontal,
    LucideTable,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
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
import { injectNarrow } from "#/blocks/data-04/components/use-narrow";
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
import { PIVOT_TABLE } from "#/ui/pivot-table";
import { SELECT } from "#/ui/select";
import {
    injectToastManager,
    type ToastData,
    ToastProvider,
    ToastTemplateSimple,
} from "#/ui/toast";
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
// A component on the consumer's element (`<div fuiData04>`), the block's
// root, which is also the toasts' Provider; its one input is `class`, the
// palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

// The features are fixed for the model's life: declared once.
const FEATURES = [dragAndDrop()];

const PRESET_ITEMS = PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.label,
}));

type View = "table" | "chart";
type Side = "left" | "right";

/** React's useId: a unique id per field list. */
let ids = 0;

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

@Component({
    selector: "[fuiData04]",
    imports: [
        LucideChartColumn,
        LucideFileDown,
        LucideSlidersHorizontal,
        LucideTable,
        CLICKABLE,
        TEXT,
        PIVOT_TABLE,
        SELECT,
        Toggle,
        ToggleGroup,
        ToastTemplateSimple,
        CsvExport,
        DrillDrawer,
        FieldList,
        ReportChart,
        ReportTable,
    ],
    hostDirectives: [ToastProvider],
    host: { "[class]": "classes()" },
    template: `
        <header [class]="header">
            <div [class]="intro">
                <h1 fuiTextHeading>Sales report</h1>
                <p [class]="summary">{{ total }} orders over the last four quarters. Press a cell to list its orders.</p>
            </div>
            <div [class]="actions">
                <ng-container fuiSelectRoot [items]="presetItems" [value]="preset()" (valueChange)="choose($event)">
                    <button fuiSelectTrigger aria-label="View" [class]="trigger">
                        <span fuiSelectValue></span>
                    </button>
                    <ng-template fuiSelectContent>
                        @for (each of presets; track each.id) {
                            <div fuiSelectItem [value]="each.id">{{ each.label }}</div>
                        }
                    </ng-template>
                </ng-container>
                <div fuiToggleGroup aria-label="Show as" [value]="[view()]" (valueChange)="show($event)">
                    <button fuiToggle value="table" variant="outline">
                        <svg lucideTable></svg>
                        <span [class]="wideLabel">Table</span>
                    </button>
                    <button fuiToggle value="chart" variant="outline">
                        <svg lucideChartColumn></svg>
                        <span [class]="wideLabel">Chart</span>
                    </button>
                </div>
                @if (narrow()) {
                    <button
                        fuiClickableButton
                        variant="outline"
                        [attr.aria-expanded]="fieldsOpen()"
                        [attr.aria-controls]="fieldsOpen() ? fieldsId : null"
                        (click)="toggleFields()"
                    >
                        <svg lucideSlidersHorizontal></svg>
                        Fields
                    </button>
                }
                <button #exportButton fuiClickableButton [class]="primary" (click)="exportCsv()">
                    <svg lucideFileDown></svg>
                    <span>Export<span [class]="wideLabel"> CSV</span></span>
                </button>
            </div>
        </header>
        <div [fuiPivotTableRoot]="model" [class]="pivot()">
            @if (showFields()) {
                <aside fuiFieldList [id]="fieldsId" [class]="fieldListClass()"></aside>
            }
            <section aria-label="Report" [class]="report">
                @if (view() === "table") {
                    <div fuiReportTable label="Sales by the report's fields" (drill)="drill($event.row, $event.col)"></div>
                } @else {
                    <div fuiReportChart></div>
                }
            </section>
            <div fuiPivotTableDragPreview><ng-template let-drag><span fuiPivotTableFieldLabel>{{ preview(drag) }}</span></ng-template></div>
        </div>
        @if (exported(); as exported) {
            <div fuiCsvExport [csv]="exported.csv" [lines]="exported.lines" (dismiss)="dismiss()"></div>
        }
        <div fuiDrillDrawer [drilled]="drilled()" [(open)]="drawerOpen" [side]="side()"></div>
        <div fuiToastTemplateSimple></div>
    `,
})
export class Data04 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex w-full flex-col gap-6 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-end justify-between gap-4";
    protected readonly intro = "flex flex-col gap-1";
    protected readonly summary = "text-sm text-palette-accent/85";
    protected readonly actions =
        "flex w-full flex-wrap items-center gap-2 @md:w-auto";
    protected readonly trigger = "w-full @md:w-48";
    protected readonly wideLabel = "sr-only @md:not-sr-only";
    protected readonly primary = "palette-neutral";
    protected readonly report = "min-w-0";

    private readonly toasts = injectToastManager<ToastData>();
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);
    protected readonly narrow = injectNarrow(896);
    protected readonly fieldsId = `data-04-fields-${++ids}`;
    private readonly fieldsPanel = viewChild(FieldList);
    private readonly csvExport = viewChild(CsvExport);
    private readonly exportButton =
        viewChild.required<ElementRef<HTMLButtonElement>>("exportButton");

    protected readonly total = ORDERS.length;
    protected readonly presets = PRESETS;
    protected readonly presetItems = PRESET_ITEMS;
    protected readonly model = createPivotTableModel(
        PRESETS[0]?.config ?? { version: 1 },
        {
            records: ORDERS,
            fields: FIELDS,
            features: FEATURES,
        },
    );
    protected readonly preset = signal(PRESETS[0]?.id ?? "");
    protected readonly view = signal<View>("table");
    protected readonly fieldsOpen = signal(false);
    protected readonly exported = signal<{
        csv: string;
        lines: number;
    } | null>(null);
    protected readonly drilled = signal<Drilled | null>(null);
    protected readonly drawerOpen = signal(false);
    protected readonly side = signal<Side>("right");

    protected readonly showFields = computed(
        () => !this.narrow() || this.fieldsOpen(),
    );
    protected readonly pivot = computed(() =>
        cn(
            !this.narrow() &&
                "grid grid-cols-[16rem_minmax(0,1fr)] items-start gap-6",
        ),
    );
    protected readonly fieldListClass = computed(() =>
        cn(this.narrow() && foundation.panel({ class: "p-3" })),
    );

    protected readonly preview = renderPreview;

    protected choose(id: unknown): void {
        const found = PRESETS.find((each) => each.id === String(id));
        if (!found) return;
        this.preset.set(found.id);
        this.model.run("document.set", { document: found.config });
    }

    protected show(next: readonly unknown[]): void {
        const [chosen] = next;
        if (chosen) this.view.set(chosen as View);
    }

    /** After the next render: the heading of what was just shown takes the focus. */
    private focusAfterRender(focus: () => void): void {
        afterNextRender(focus, { injector: this.injector });
    }

    protected toggleFields(): void {
        const opening = !this.fieldsOpen();
        this.fieldsOpen.set(opening);
        if (opening)
            this.focusAfterRender(() => this.fieldsPanel()?.focusHeading());
    }

    protected exportCsv(): void {
        const csv = toCsv(this.model.get("table"), {
            format: csvText(this.model),
            guardFormulas: true,
        });
        const lines = csv.split("\r\n").filter(Boolean).length;
        this.exported.set({ csv, lines });
        this.focusAfterRender(() => this.csvExport()?.focusHeading());
        this.toasts.add({
            title: "CSV exported",
            description: `${lines} lines are ready to copy.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected dismiss(): void {
        this.exported.set(null);
        this.exportButton().nativeElement.focus();
    }

    protected drill(row: number, col: number): void {
        const model = this.model;
        const rowLine = model.get("visible-rows")[row];
        const colLine = model.get("visible-cols")[col];
        if (!rowLine || !colLine) return;
        const position = { rowKey: rowLine.key, colKey: colLine.key };
        const values = model.get("pivot-table-json").values;
        const valueId = rowLine.valueId ?? colLine.valueId ?? values[0]?.id;
        const value = values.find((each) => each.id === valueId);
        const cell = model.get("cell-value-by", { row, col });
        this.drilled.set({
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
        this.side.set(inlineEnd(this.host.nativeElement));
        this.drawerOpen.set(true);
    }
}
