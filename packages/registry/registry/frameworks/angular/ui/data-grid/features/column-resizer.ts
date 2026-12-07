import { Component, computed, input } from "@angular/core";
import {
    type HeaderCellInfo,
    injectDataGrid,
} from "@fragiola/data-grid-angular";
import { DataGridColumnResizer as DataGridColumnResizerPrimitive } from "@fragiola/data-grid-angular/column-resize";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { installed } from "./installed";

// A column's resize handle (columnResize()), in Angular (React's:
// ui/data-grid/features/column-resizer.tsx), on the package's
// `*dataGridColumnResizer`: a vertical `separator` on the header cell's
// boundary with the columns that scroll — its end edge, its start edge for
// a column pinned at the end (`data-edge`). A drag resizes the column; F2
// (or Tab among the cell's controls) hands it the keys: the arrows move it
// 10px (Shift: 50), Home / End go to the limits, Enter (or a double click)
// fits the column to its content, Escape gives the keys back. Named
// "Resize <column>" unless given an `aria-label`. Nothing without
// columnResize() installed, or under a column that does not resize:
//
//   <div fuiDataGridColumnResizer [cell]="cell"></div>
//
// A component whose host is `contents`: the handle is the package's
// structural element, rendered only where the column resizes.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiDataGridColumnResizer]",
    imports: [DataGridColumnResizerPrimitive],
    host: { class: "contents" },
    template: `@if (shown()) {<div *dataGridColumnResizer="cell(); let state" data-slot="data-grid-column-resizer" [attr.data-edge]="state.edge" [attr.aria-label]="label()" [class]="classes()"></div>}`,
})
export class DataGridColumnResizer<TRow = unknown> {
    /** The header cell whose column (or group's columns) it resizes. */
    readonly cell = input.required<HeaderCellInfo<TRow>>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #grid = injectDataGrid<TRow>();

    protected readonly shown = computed(() =>
        installed(this.#grid.model, "columnResize"),
    );
    protected readonly label = computed(() => {
        const cell = this.cell();
        return (
            this.ariaLabel() ??
            `Resize ${cell.column?.name ?? cell.group?.name ?? cell.key}`
        );
    });
    protected readonly classes = computed(() =>
        cn(sheet.columnResizer(), this.userClass()),
    );
}
