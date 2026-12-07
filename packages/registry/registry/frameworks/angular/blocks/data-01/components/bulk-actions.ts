import { Component, input, output } from "@angular/core";
import { LucidePower, LucideTrash2, LucideX } from "@lucide/angular";
import { TOOLBAR } from "#/ui/toolbar";

// What the selected rows can do together: suspend them, delete them (the
// confirmation) or clear the selection; the owner is left out of both. Shown only while rows are
// selected; the count is a polite live region, so a screen reader hears
// the selection grow. React's callbacks are outputs (`suspend`, `delete`,
// `clear`). A component that renders the toolbar (`contents`).
@Component({
    selector: "[fuiBulkActions]",
    imports: [TOOLBAR, LucidePower, LucideTrash2, LucideX],
    host: { class: "contents" },
    template: `
        <div fuiToolbarRoot aria-label="Selected users" [class]="bar">
            <span aria-live="polite" [class]="countClass">{{ count() }} selected</span>
            <div fuiToolbarSeparator></div>
            <button fuiToolbarButton [disabled]="disabled()" (click)="suspend.emit()">
                <svg lucidePower></svg>
                Suspend
            </button>
            <button fuiToolbarButton [class]="danger" [disabled]="disabled()" (click)="delete.emit()">
                <svg lucideTrash2></svg>
                Delete
            </button>
            <button fuiToolbarButton [class]="end" (click)="clear.emit()">
                <svg lucideX></svg>
                Clear selection
            </button>
        </div>
    `,
})
export class BulkActions {
    readonly count = input.required<number>();
    /** nothing selected can be changed (only the owner) */
    readonly disabled = input.required<boolean>();
    readonly suspend = output();
    readonly delete = output();
    readonly clear = output();
    protected readonly bar = "palette-raised w-full flex-wrap";
    protected readonly countClass = "px-2 text-sm font-medium tabular-nums";
    protected readonly danger = "palette-danger";
    protected readonly end = "ms-auto";
}
