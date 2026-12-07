import { Component, inject, input, output } from "@angular/core";
import {
    type CellState,
    injectPivotTableState,
    PivotTableRowCell,
    type ValueGridCell,
} from "@fragiola/pivot-table-angular";
import { formatValue, keyLabel, valueLabel } from "#/blocks/data-04/data";
import { PIVOT_TABLE } from "#/ui/pivot-table";
import { PivotTableHeaderCell } from "#/ui/pivot-table/parts";

// The report as a table, composed from the pivot's parts like its
// template: the column headers over the row headers (a group's with its
// collapse toggle) and the value cells, revenue in dollars. A value cell
// opens its records (`drill`, React's `onDrill`, with its row line and
// column line) on a press, or on Enter while it has the table's roving
// focus. The row and column labels are the fields'. A component that
// renders the frame (`contents`).
//
// React's children functions are a component on each `tr` here (as the
// Template.Simple's row), so each line's cells live in the row's own view,
// and a component on each header cell for its label.

// A header's label — "Total", a value's "Sum of Revenue", a subtotal's
// "Europe total", else its key — after its collapse toggle. On its
// HeaderCell's `th`; the label is a selection of the model: the header
// renders again only when it changes.
@Component({
    selector: "[fuiReportHeader]",
    imports: [PIVOT_TABLE],
    template: `<span fuiPivotTableHeaderLabel><span fuiPivotTableToggle [header]="state()" [label]="label()"></span>{{ label() }}</span>`,
})
class ReportHeader {
    protected readonly state = inject(PivotTableHeaderCell).state;
    protected readonly label = injectPivotTableState((model) => {
        const state = this.state();
        if (state.kind === "total") return "Total";
        if (state.kind === "value") {
            const value = model
                .get("pivot-table-json")
                .values.find((each) => each.id === state.valueId);
            return value ? valueLabel(value) : "";
        }
        const last = keyLabel(state.key.at(-1));
        return state.kind === "subtotal" ? `${last} total` : last;
    });
}

// A row's parts, on the row's `tr`: the corner, the headers and the value
// cells, each cell's value in dollars when its value adds revenue up.
@Component({
    selector: "[fuiReportRow]",
    imports: [PIVOT_TABLE, PivotTableRowCell, ReportHeader],
    template: `<ng-container *pivotTableRowCell="let cell">@if (cell.part === "corner") {<td fuiPivotTableCorner></td>} @else if (cell.part === "header-cell") {<th [fuiPivotTableHeaderCell]="cell" fuiReportHeader></th>} @else {<td [fuiPivotTableCell]="cell" #value="fuiPivotTableCell" aria-haspopup="dialog" [class]="pointer" (click)="table.open(cell)" (keydown)="enter($event, cell)">{{ format(value.state()) }}</td>}</ng-container>`,
})
class ReportRow {
    protected readonly table = inject(ReportTable);
    protected readonly pointer = "cursor-pointer";
    // The values that add revenue up, by id: "revenue,…".
    readonly #money = injectPivotTableState((model) =>
        model
            .get("pivot-table-json")
            .values.filter((value) => value.fields.includes("revenue"))
            .map((value) => value.id)
            .join(","),
    );

    protected format(state: CellState): string {
        return formatValue(
            state.value,
            state.kind,
            state.valueId !== null &&
                this.#money().split(",").includes(state.valueId),
        );
    }

    protected enter(event: KeyboardEvent, cell: ValueGridCell): void {
        if (event.key !== "Enter") return;
        event.preventDefault();
        this.table.open(cell);
    }
}

@Component({
    selector: "[fuiReportTable]",
    imports: [PIVOT_TABLE, ReportRow],
    host: { class: "contents" },
    template: `
        <div fuiPivotTableFrame [class]="frame">
            <table fuiPivotTableTable [attr.aria-label]="label()">
                <thead fuiPivotTableHead><tr *fuiPivotTableCols="let rowIndex" [fuiPivotTableRow]="rowIndex" fuiReportRow></tr></thead>
                <tbody fuiPivotTableBody><tr *fuiPivotTableRows="let row" [fuiPivotTableRow]="row.rowIndex" fuiReportRow></tr></tbody>
            </table>
        </div>
    `,
})
export class ReportTable {
    readonly label = input.required<string>();
    /** A value cell opened: its row line and column line (React's onDrill). */
    readonly drill = output<{ row: number; col: number }>();
    protected readonly frame = "max-h-[32rem]";

    /** Opens the records of a value cell. */
    open(cell: ValueGridCell): void {
        this.drill.emit({ row: cell.row, col: cell.col });
    }
}
