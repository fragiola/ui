import { Component, computed, input } from "@angular/core";
import {
    type HeaderCellInfo,
    injectDataGrid,
    injectGridView,
    injectHeaderCell,
} from "@fragiola/data-grid-angular";
import { sortColumnsOf } from "@fragiola/data-grid-angular/sorting";
import {
    LucideArrowDown,
    LucideArrowUp,
    LucideArrowUpDown,
} from "@lucide/angular";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { installed } from "./installed";

// The sort's mark in a header cell (sorting()), in Angular (React's:
// ui/data-grid/features/sort-indicator.tsx): an arrow up while its column
// sorts ascending, down while descending, and — while more than one column
// sorts — its place in the sort beside it. An unsorted sortable column
// shows a faint up-down mark while its header is hovered. Decorative
// (`aria-hidden`): the header cell's `aria-sort` says it. Nothing without
// sorting() installed, or on a column that does not sort. Put it in the
// header cell's Label, after its Title:
//
//   <span fuiDataGridSortIndicator [cell]="cell"></span>
//
// A component whose host is `contents`: the mark is rendered only when it
// shows. The sort itself is the package's: a click, Enter or Space on the
// header cell (Ctrl or ⌘ adds a column).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiDataGridSortIndicator]",
    imports: [LucideArrowUp, LucideArrowDown, LucideArrowUpDown],
    host: { class: "contents" },
    template: `@if (shown()) {<span data-slot="data-grid-sort-indicator" [attr.data-sort]="direction() ?? null" aria-hidden="true" [class]="classes()">@switch (direction()) {@case ("ascending") {<svg lucideArrowUp></svg>} @case ("descending") {<svg lucideArrowDown></svg>} @default {<svg lucideArrowUpDown></svg>}}@if (priority() !== undefined) {<span [class]="priorityClass">{{ priority() }}</span>}</span>}`,
})
export class DataGridSortIndicator<TRow = unknown> {
    /** The header cell it shows the sort of. */
    readonly cell = input.required<HeaderCellInfo<TRow>>();
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #grid = injectDataGrid<TRow>();
    readonly #view = injectGridView<TRow>();
    readonly #header = injectHeaderCell<TRow>(this.cell);

    protected readonly shown = computed(
        () =>
            installed(this.#grid.model, "sorting") &&
            this.#header.state().sortable === true,
    );
    protected readonly direction = computed(
        () => this.#header.state().sortDirection,
    );
    /** Its place in the sort, while more than one column sorts. */
    protected readonly priority = computed(() =>
        sortColumnsOf(this.#view()).length > 1
            ? this.#header.state().sortPriority
            : undefined,
    );
    protected readonly classes = computed(() =>
        cn(sheet.sortIndicator(), this.userClass()),
    );
    protected readonly priorityClass = sheet.sortPriority();
}
