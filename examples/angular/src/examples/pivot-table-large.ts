import { Component, type ElementRef, inject, viewChild } from "@angular/core";
import {
    type CellState,
    type FieldConfig,
    type HeaderCellState,
    injectPivotTableState,
    type PivotTableDocumentJson,
    PivotTableRowCell,
} from "@fragiola/pivot-table-angular";
import { virtualization } from "@fragiola/pivot-table-angular/virtualization";
import { PIVOT_TABLE } from "#/components/ui/pivot-table";
import { PivotTableHeaderCell } from "#/components/ui/pivot-table/parts";

// A large pivot table, virtualized: 5,760 orders grouped by region,
// country, product and month — over three thousand lines — of which only the
// lines in view (and a few past each edge) are in the page.
// `virtualization()` from the package's own entry does it: the table's
// Frame is the element that scrolls (its `scrollElement`, with a height),
// the head and the row headers stay in view, and the keyboard still goes
// everywhere (PageDown moves a screen). Composed from the parts: the
// table alone, with no field list.

type Order = {
    region: string;
    country: string;
    product: string;
    month: number;
    year: number;
    units: number;
};

const REGIONS = {
    Europe: ["France", "Germany", "Italy", "Spain", "Poland", "Sweden"],
    Americas: ["Brazil", "Canada", "Chile", "Mexico", "Peru", "USA"],
    Asia: ["China", "India", "Japan", "Korea", "Vietnam", "Thailand"],
    Africa: ["Egypt", "Ghana", "Kenya", "Morocco", "Nigeria", "Senegal"],
} as const;

const PRODUCTS = [
    "Bike",
    "Helmet",
    "Lock",
    "Light",
    "Pump",
    "Bottle",
    "Gloves",
    "Bag",
    "Bell",
    "Mirror",
] as const;

const ORDERS: Order[] = Object.entries(REGIONS).flatMap(
    ([region, countries], r) =>
        countries.flatMap((country, c) =>
            PRODUCTS.flatMap((product, p) =>
                [2024, 2025].flatMap((year, y) =>
                    Array.from({ length: 12 }, (_, m) => ({
                        region,
                        country,
                        product,
                        month: m + 1,
                        year,
                        units:
                            1 + ((r * 7 + c * 11 + p * 13 + m * 17 + y) % 40),
                    })),
                ),
            ),
        ),
);

const FIELDS: readonly FieldConfig[] = [{ name: "units", areas: ["values"] }];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country", "product", "month"],
    cols: ["year"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
};

const UNITS = new Intl.NumberFormat();

const MONTHS = new Intl.DateTimeFormat("en", { month: "long" });

/** A key's label: a month's name at the month level, else the key. */
function keyText(state: HeaderCellState, fields: readonly string[]): string {
    if (state.kind === "total") return "Total";
    const key = state.key.at(-1);
    if (fields[state.key.length - 1] === "month" && typeof key === "number") {
        return MONTHS.format(new Date(2024, key - 1, 1));
    }
    return String(key);
}

// A header's label, after its toggle: a selection of the model, so the
// header renders again only when its words change.
@Component({
    selector: "[largeHeader]",
    imports: [PIVOT_TABLE],
    template: `
        <span fuiPivotTableHeaderLabel>
            <span fuiPivotTableToggle [header]="state()" [label]="label()"></span>
            {{ label() }}
        </span>
    `,
})
class LargeHeader {
    protected readonly state = inject(PivotTableHeaderCell).state;
    protected readonly label = injectPivotTableState((model) =>
        keyText(this.state(), model.get("pivot-table-json")[this.state().axis]),
    );
}

// A row's parts, on its `tr`: the row's own view holds its cells, so the
// package creates only the lines that enter the window.
@Component({
    selector: "[largeRow]",
    imports: [PIVOT_TABLE, PivotTableRowCell, LargeHeader],
    template: `
        <ng-container *pivotTableRowCell="let cell">
            @if (cell.part === "corner") {
                <td fuiPivotTableCorner></td>
            } @else if (cell.part === "header-cell") {
                <th [fuiPivotTableHeaderCell]="cell" largeHeader></th>
            } @else {
                <td [fuiPivotTableCell]="cell" #value="fuiPivotTableCell">{{ text(value.state()) }}</td>
            }
        </ng-container>
    `,
})
class LargeRow {
    protected text(state: CellState): string {
        return typeof state.value === "number" ? UNITS.format(state.value) : "";
    }
}

@Component({
    selector: "example-pivot-table-large",
    imports: [PIVOT_TABLE, LargeRow],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiPivotTableRoot [defaultConfig]="config" [records]="orders" [fields]="fields" [features]="features">
                <p class="text-sm text-palette-accent/85"><ng-container>{{ count }}</ng-container> orders, by region, country, product and month.</p>
                <div fuiPivotTableFrame #frame class="h-96">
                    <table fuiPivotTableTable aria-label="Units by region, country, product and month">
                        <thead fuiPivotTableHead>
                            <tr *fuiPivotTableCols="let rowIndex" [fuiPivotTableRow]="rowIndex" largeRow></tr>
                        </thead>
                        <tbody fuiPivotTableBody>
                            <tr *fuiPivotTableRows="let row" [fuiPivotTableRow]="row.rowIndex" largeRow></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
})
export default class PivotTableLarge {
    protected readonly config = CONFIG;
    protected readonly orders = ORDERS;
    protected readonly fields = FIELDS;
    protected readonly count = UNITS.format(ORDERS.length);
    private readonly frame = viewChild<ElementRef<HTMLDivElement>>("frame");
    // read once, at mount: the frame is the element that scrolls
    protected readonly features = [
        virtualization({
            estimateRowSize: 36,
            overscan: 6,
            scrollElement: () => this.frame()?.nativeElement ?? null,
        }),
    ];
}
