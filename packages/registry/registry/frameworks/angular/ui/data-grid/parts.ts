import {
    afterNextRender,
    Component,
    computed,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    input,
    Renderer2,
    signal,
} from "@angular/core";
import {
    type CellsContext,
    DataGridBody as DataGridBodyPrimitive,
    DataGridCellContent,
    DataGridCell as DataGridCellPrimitive,
    DataGridCells as DataGridCellsPrimitive,
    DataGridEmpty as DataGridEmptyPrimitive,
    type DataGridFeatures,
    DataGridGrid as DataGridGridPrimitive,
    DataGridHeaderCell as DataGridHeaderCellPrimitive,
    DataGridHeaderCells as DataGridHeaderCellsPrimitive,
    DataGridHeader as DataGridHeaderPrimitive,
    DataGridHeaderRow as DataGridHeaderRowPrimitive,
    DataGridHeaderRows as DataGridHeaderRowsPrimitive,
    DataGridRoot as DataGridRootPrimitive,
    DataGridRow as DataGridRowPrimitive,
    DataGridRows as DataGridRowsPrimitive,
    type HeaderCellsContext,
    type HeaderRowsContext,
    type RowsContext,
    type TypedBy,
} from "@fragiola/data-grid-angular";
import { DataGridColumnResize } from "@fragiola/data-grid-angular/column-resize";
import { DataGridEditing } from "@fragiola/data-grid-angular/editing";
import { DataGridFiltering } from "@fragiola/data-grid-angular/filtering";
import type { LocalRowsResult } from "@fragiola/data-grid-angular/local";
import { DataGridNavigation } from "@fragiola/data-grid-angular/navigation";
import { DataGridPagination } from "@fragiola/data-grid-angular/pagination";
import { DataGridRowSelection } from "@fragiola/data-grid-angular/row-selection";
import { DataGridSorting } from "@fragiola/data-grid-angular/sorting";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";

// Data Grid's parts, styled, in Angular (React's: ui/data-grid/parts.tsx).
// Virtualization, the keys, the active cell, the column model and every
// feature's behaviour come from @fragiola/data-grid-angular; appearance
// comes from the `sheet` family. Each part is a directive (or a component
// where it renders markup) on the consumer's own element, composing the
// package's directive of the same name through `hostDirectives` and adding
// only its member's classes and its `data-slot`:
//
//   <div fuiDataGridRoot [features]="features" [localRows]="local" [columns]="columns">
//     <div fuiDataGridGrid aria-label="People">
//       <div fuiDataGridHeader>                       the sticky header (rendered while there is one)
//         <div fuiDataGridHeaderRow>
//           <ng-template fuiDataGridHeaderCells let-cell>
//             <div [fuiDataGridHeaderCell]="cell"></div>   its content: the column's, unless given
//           </ng-template>
//         </div>
//       </div>
//       <div fuiDataGridBody>
//         <ng-template fuiDataGridRows let-row>
//           <div [fuiDataGridRow]="row">
//             <ng-template fuiDataGridCells let-cell>
//               <div [fuiDataGridCell]="cell"></div>       its content: the column's, unless given
//             </ng-template>
//           </div>
//         </ng-template>
//       </div>
//       <div fuiDataGridEmpty>No rows</div>             while there are no rows
//     </div>
//   </div>
//
// React's children functions (HeaderRows, HeaderCells, Rows, Cells) are the
// package's template directives on the consumer's `<ng-template>`, typed by
// the columns or the root they are given (`[fuiDataGridRows]="columns"`).
// The package's structural parts (`*dataGridHeader`, `*dataGridEmpty`)
// render their own element: Header and Empty are components whose host is
// `contents`, holding that element. A cell's content is the package's
// `*dataGridCellContent` (its column's renderer, else its value), which
// HeaderCell and Cell render unless given content.
//
// The root takes React's Root props: the package's root inputs, and the
// inputs and outputs of the common features' directives (navigation,
// sorting, column resizing, row selection, filtering, editing, pagination),
// which the Root applies on its element, as React's Root takes their props;
// each reads nothing without its feature installed. React's
// `{...local.props}` is `[localRows]="local"` (`injectLocalRows`). React's
// function `className` has no Angular form: style a state with its `data-*`
// attributes. The model API (injectDataGrid, createDataGridRef, the
// features, injectLocalRows, the types) is imported from the package.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/**
 * A part's own classes, merged with the consumer's `class`. Without one,
 * the member's string as it is (a cell renders often).
 */
@Directive()
abstract class DataGridPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: string;
    protected readonly classes = computed(() => {
        const given = this.userClass();
        return given ? cn(this.own, given) : this.own;
    });
}

type Overflow = { start: boolean; end: boolean };

/**
 * The grid's root: the scroll container, and the frame (`line` border,
 * `rounded-lg`, the palette in scope's `base`). Give it a size (a height,
 * or a flex parent): the grid inside is as large as the dataset.
 *
 * Density: unless given, the rows' heights are the engine's settings, from
 * the spacing scale — a row nine steps (36px at the default density), a
 * header row ten (40px), or seventeen with filtering() installed (a name
 * above a filter), measured on a probe ten steps square that the Root puts
 * first in its element. Virtualization stays exact at any density: the
 * engine is told the height, never left to CSS. A function or "auto"
 * `rowHeight` is the consumer's, as given.
 */
@Directive({
    selector: "[fuiDataGridRoot]",
    hostDirectives: [
        {
            directive: DataGridRootPrimitive,
            inputs: [
                "columns",
                "rows",
                "rowCount",
                "getRow",
                "getRowMeta",
                "rowKey",
                "rowHeight",
                "estimatedRowHeight",
                "headerRowHeight",
                "endReachedThreshold",
                "overscan",
                "maxScrollSize",
                "direction",
                "ownTabStop",
                "features",
                "gridRef",
            ],
            outputs: [
                "rowWindowChange",
                "columnWindowChange",
                "rowsEndReached",
            ],
        },
        {
            directive: DataGridNavigation,
            inputs: ["activePosition", "defaultActivePosition"],
            outputs: ["activePositionChange"],
        },
        {
            directive: DataGridSorting,
            inputs: ["sortColumns", "defaultSortColumns"],
            outputs: ["sortColumnsChange"],
        },
        {
            directive: DataGridColumnResize,
            inputs: ["columnWidths", "defaultColumnWidths"],
            outputs: ["columnWidthsChange"],
        },
        {
            directive: DataGridRowSelection,
            inputs: [
                "rowSelection",
                "isRowSelectable",
                "selectedRowKeys",
                "defaultSelectedRowKeys",
            ],
            outputs: ["selectedRowKeysChange"],
        },
        {
            directive: DataGridFiltering,
            inputs: ["columnFilters", "defaultColumnFilters"],
            outputs: ["columnFiltersChange"],
        },
        {
            directive: DataGridEditing,
            inputs: ["editingCell", "defaultEditingCell"],
            outputs: ["editingCellChange", "cellEdit"],
        },
        {
            directive: DataGridPagination,
            inputs: [
                "pageIndex",
                "defaultPageIndex",
                "pageSize",
                "defaultPageSize",
                "totalRowCount",
            ],
            outputs: ["pageIndexChange", "pageSizeChange"],
        },
    ],
    host: {
        "data-slot": "data-grid",
        "[attr.data-overflow-start]": "overflow().start ? '' : null",
        "[attr.data-overflow-end]": "overflow().end ? '' : null",
        "[class]": "classes()",
        "(scroll)": "updateOverflow()",
    },
})
export class DataGridRoot extends DataGridPart {
    /** Rows in memory (`injectLocalRows`): their rows and their features' state, over the inputs. */
    // biome-ignore lint/suspicious/noExplicitAny: any rows and features, as the package's [dataGridLocalRows] takes them
    readonly localRows = input<LocalRowsResult<any, DataGridFeatures>>();
    protected readonly own = sheet.root();

    readonly #root = inject(DataGridRootPrimitive);
    readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    /** The spacing scale in pixels: 4 (Tailwind's 0.25rem at 16px) until it is measured. */
    readonly #step = signal(4);
    /**
     * Whether the frame hides content past its start or its end edge
     * (scrolled sideways, or columns wider than it): what the pinned edges'
     * shadow reads.
     */
    protected readonly overflow = signal<Overflow>({
        start: false,
        end: false,
    });

    constructor() {
        super();
        const renderer = inject(Renderer2);
        const destroyRef = inject(DestroyRef);
        // the probe, first in the element, before the consumer's content
        const probe: HTMLElement = renderer.createElement("span");
        renderer.setAttribute(probe, "aria-hidden", "true");
        renderer.setAttribute(probe, "class", sheet.probe());
        renderer.insertBefore(this.#host, probe, this.#host.firstChild);

        // the heights, unless given, from the scale (an input-like source:
        // rows in memory and the other sources win over it)
        destroyRef.onDestroy(
            this.#root.addPropsSource(
                () => {
                    const filtering = (this.#root.features() ?? []).some(
                        (feature) => feature.name === "filtering",
                    );
                    const step = this.#step();
                    return {
                        rowHeight: this.#root.rowHeight() ?? step * 9,
                        headerRowHeight:
                            this.#root.headerRowHeight() ??
                            step * (filtering ? 17 : 10),
                    };
                },
                { inputs: true },
            ),
        );
        // React's {...local.props}: the package's [dataGridLocalRows]
        destroyRef.onDestroy(
            this.#root.addPropsSource(() => this.localRows()?.props ?? {}),
        );

        afterNextRender(() => {
            const measure = () => {
                // its layout size: a transform above the grid never skews it
                const size = probe.offsetWidth;
                if (size > 0) this.#step.set(size / 10);
            };
            measure();
            const scale = new ResizeObserver(measure);
            scale.observe(probe);
            this.updateOverflow();
            // the frame's size, and the grid's (the columns' widths), change it
            const frame = new ResizeObserver(() => this.updateOverflow());
            frame.observe(this.#host);
            const grid = this.#host.querySelector(
                ":scope > [data-grid-part=grid]",
            );
            if (grid) frame.observe(grid);
            destroyRef.onDestroy(() => {
                scale.disconnect();
                frame.disconnect();
            });
        });
    }

    // `scrollLeft` is negative right to left; its size is what counts.
    protected updateOverflow(): void {
        const element = this.#host;
        const scrolled = Math.abs(element.scrollLeft);
        const next = {
            start: scrolled > 0.5,
            end: scrolled + element.clientWidth < element.scrollWidth - 0.5,
        };
        const current = this.overflow();
        if (current.start !== next.start || current.end !== next.end) {
            this.overflow.set(next);
        }
    }
}

/**
 * The grid (`role="grid"` with navigation(), else `table`) and the sizer.
 * Name it (`aria-label`): the package sets no names.
 */
@Directive({
    selector: "[fuiDataGridGrid]",
    hostDirectives: [DataGridGridPrimitive],
    host: { "data-slot": "data-grid-grid", "[class]": "classes()" },
})
export class DataGridGrid extends DataGridPart {
    protected readonly own = sheet.grid();
}

/**
 * The sticky header (`rowgroup`), opaque on `soft`: the package's
 * `*dataGridHeader`, rendered while the grid has header rows, around the
 * consumer's content.
 */
@Component({
    selector: "[fuiDataGridHeader]",
    imports: [DataGridHeaderPrimitive],
    host: { class: "contents" },
    template: `<div *dataGridHeader data-slot="data-grid-header" [class]="classes()"><ng-content /></div>`,
})
export class DataGridHeader extends DataGridPart {
    protected readonly own = sheet.header();
}

/** The header rows, one per level of column groups (`let-row`): no element, no style. */
@Directive({
    selector: "[fuiDataGridHeaderRows]",
    hostDirectives: [DataGridHeaderRowsPrimitive],
})
export class DataGridHeaderRows<TRow = unknown> {
    /** What types the template's row (optional): the columns, or the root. */
    readonly fuiDataGridHeaderRows = input<TypedBy<TRow>>();
    static ngTemplateContextGuard<TRow>(
        _directive: DataGridHeaderRows<TRow>,
        _context: unknown,
    ): _context is HeaderRowsContext<TRow> {
        return true;
    }
}

/** A header row (`role="row"`): `[fuiDataGridHeaderRow]="row"`, or none for the columns' row. */
@Directive({
    selector: "[fuiDataGridHeaderRow]",
    hostDirectives: [
        {
            directive: DataGridHeaderRowPrimitive,
            inputs: ["dataGridHeaderRow: fuiDataGridHeaderRow"],
        },
    ],
    host: { "data-slot": "data-grid-header-row", "[class]": "classes()" },
})
export class DataGridHeaderRow extends DataGridPart {
    protected readonly own = sheet.headerRow();
}

/** A header row's cells (`let-cell`): no element, no style. */
@Directive({
    selector: "[fuiDataGridHeaderCells]",
    hostDirectives: [DataGridHeaderCellsPrimitive],
})
export class DataGridHeaderCells<TRow = unknown> {
    /** What types the template's cell (optional): the columns, or the root. */
    readonly fuiDataGridHeaderCells = input<TypedBy<TRow>>();
    static ngTemplateContextGuard<TRow>(
        _directive: DataGridHeaderCells<TRow>,
        _context: unknown,
    ): _context is HeaderCellsContext<TRow> {
        return true;
    }
}

/**
 * A header cell (`columnheader`), a column's or a group's:
 * `[fuiDataGridHeaderCell]="cell"`. Without content, the package's (the
 * column's `renderHeaderCell`, else its `name`); with it, only it — put
 * `<ng-container *dataGridCellContent />` in a HeaderTitle, beside the
 * feature pieces.
 */
@Component({
    selector: "[fuiDataGridHeaderCell]",
    imports: [DataGridCellContent],
    hostDirectives: [
        {
            directive: DataGridHeaderCellPrimitive,
            inputs: ["dataGridHeaderCell: fuiDataGridHeaderCell"],
        },
    ],
    host: { "data-slot": "data-grid-header-cell", "[class]": "classes()" },
    template: `<ng-content><ng-container *dataGridCellContent /></ng-content>`,
})
export class DataGridHeaderCell extends DataGridPart {
    protected readonly own = sheet.headerCell();
}

/** A header cell's label: its title and, after it, the sort indicator. */
@Directive({
    selector: "[fuiDataGridHeaderLabel]",
    host: { "data-slot": "data-grid-header-label", "[class]": "classes()" },
})
export class DataGridHeaderLabel extends DataGridPart {
    protected readonly own = sheet.headerLabel();
}

/** A header cell's name, truncated. */
@Directive({
    selector: "[fuiDataGridHeaderTitle]",
    host: { "data-slot": "data-grid-header-title", "[class]": "classes()" },
})
export class DataGridHeaderTitle extends DataGridPart {
    protected readonly own = sheet.headerTitle();
}

/**
 * The body (`rowgroup`), the layer the engine moves with the rows. No look
 * of its own: the rows carry it.
 */
@Directive({
    selector: "[fuiDataGridBody]",
    hostDirectives: [DataGridBodyPrimitive],
    host: { "data-slot": "data-grid-body" },
})
export class DataGridBody {}

/** The rendered rows (`let-row`): no element, no style. */
@Directive({
    selector: "[fuiDataGridRows]",
    hostDirectives: [DataGridRowsPrimitive],
})
export class DataGridRows<TRow = unknown> {
    /** What types the template's row (optional): the columns, or the root. */
    readonly fuiDataGridRows = input<TypedBy<TRow>>();
    static ngTemplateContextGuard<TRow>(
        _directive: DataGridRows<TRow>,
        _context: unknown,
    ): _context is RowsContext<TRow> {
        return true;
    }
}

/** A body row (`role="row"`): its rule, hover, active and selected fills. */
@Directive({
    selector: "[fuiDataGridRow]",
    hostDirectives: [
        {
            directive: DataGridRowPrimitive,
            inputs: ["dataGridRow: fuiDataGridRow"],
        },
    ],
    host: { "data-slot": "data-grid-row", "[class]": "classes()" },
})
export class DataGridRow extends DataGridPart {
    protected readonly own = sheet.row();
}

/** A row's cells (`let-cell`): no element, no style. */
@Directive({
    selector: "[fuiDataGridCells]",
    hostDirectives: [DataGridCellsPrimitive],
})
export class DataGridCells<TRow = unknown> {
    /** What types the template's cell (optional): the columns, or the root. */
    readonly fuiDataGridCells = input<TypedBy<TRow>>();
    static ngTemplateContextGuard<TRow>(
        _directive: DataGridCells<TRow>,
        _context: unknown,
    ): _context is CellsContext<TRow> {
        return true;
    }
}

/**
 * A body cell (`gridcell` with navigation(), else `cell`):
 * `[fuiDataGridCell]="cell"`. Without content, the column's `renderCell`
 * (its editor while edited), else its value as text.
 */
@Component({
    selector: "[fuiDataGridCell]",
    imports: [DataGridCellContent],
    hostDirectives: [
        {
            directive: DataGridCellPrimitive,
            inputs: ["dataGridCell: fuiDataGridCell"],
        },
    ],
    host: { "data-slot": "data-grid-cell", "[class]": "classes()" },
    template: `<ng-content><ng-container *dataGridCellContent /></ng-content>`,
})
export class DataGridCell extends DataGridPart {
    protected readonly own = sheet.cell();
}

/**
 * What the grid shows while it has no rows: "No rows" unless given
 * content. The package's `*dataGridEmpty` (in a row and an area of its
 * own), around the consumer's content. Place it after the Header.
 */
@Component({
    selector: "[fuiDataGridEmpty]",
    imports: [DataGridEmptyPrimitive],
    host: { class: "contents" },
    template: `<div *dataGridEmpty data-slot="data-grid-empty" [class]="classes()"><ng-content>No rows</ng-content></div>`,
})
export class DataGridEmpty extends DataGridPart {
    protected readonly own = sheet.empty();
}
