import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    Directive,
    inject,
    input,
    TemplateRef,
} from "@angular/core";
import {
    type AreaName,
    type ColsContext,
    type HeaderCellState,
    PivotTableArea as PivotTableAreaPrimitive,
    PivotTableAreas as PivotTableAreasPrimitive,
    PivotTableBody as PivotTableBodyPrimitive,
    PivotTableCell as PivotTableCellPrimitive,
    PivotTableCols as PivotTableColsPrimitive,
    PivotTableCorner as PivotTableCornerPrimitive,
    PivotTableField as PivotTableFieldPrimitive,
    PivotTableHeaderCell as PivotTableHeaderCellPrimitive,
    PivotTableHead as PivotTableHeadPrimitive,
    PivotTableRoot as PivotTableRootPrimitive,
    PivotTableRow as PivotTableRowPrimitive,
    PivotTableRows as PivotTableRowsPrimitive,
    PivotTableTable as PivotTableTablePrimitive,
    PivotTableValue as PivotTableValuePrimitive,
    type RowsContext,
} from "@fragiola/pivot-table-angular";
import {
    DragPreview as DragPreviewPrimitive,
    DropIndicator as DropIndicatorPrimitive,
} from "@fragiola/pivot-table-angular/drag-and-drop";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// The pivot table's parts, styled, in Angular (React's: ui/pivot-table/
// parts.tsx). The model, the computation, the table's keyboard (one tab
// stop, a roving focus over its headers and cells), the collapse, the
// filters, drag and drop and virtualization come from
// @fragiola/pivot-table-angular; appearance comes from the `pivot` family.
// Each part is a directive on the consumer's own element composing the
// package's directive of the same name (`hostDirectives`, its inputs and
// outputs forwarded) and only adds its member's classes, merged with the
// consumer's `class` by cn(). A part's state is the package's `data-*`
// attributes, which the family reads, and its `state()` through the part's
// `exportAs` (`#area="fuiPivotTableArea"`, React's render state).
//
//   <div fuiPivotTableRoot [records]="sales" [fields]="fields" [defaultConfig]="config">
//     <div fuiPivotTableAreas>
//       <div fuiPivotTableArea="rows" aria-label="Rows" #area="fuiPivotTableArea">
//         <div *pivotTableAreaItem="let field" [fuiPivotTableField]="field">…</div>
//         <span fuiPivotTableDropIndicator></span>
//       </div>
//     </div>
//     <div fuiPivotTableFrame>
//       <table fuiPivotTableTable aria-label="Revenue">
//         <thead fuiPivotTableHead><tr *fuiPivotTableCols="let rowIndex" [fuiPivotTableRow]="rowIndex">…</tr></thead>
//         <tbody fuiPivotTableBody><tr *fuiPivotTableRows="let row" [fuiPivotTableRow]="row.rowIndex">…</tr></tbody>
//       </table>
//     </div>
//   </div>
//
// React's Area and Row children functions are the package's own item
// templates (`*pivotTableAreaItem="let item"`, `*pivotTableRowCell="let
// cell"`): they render no element, so there is nothing to style. Cols and
// Rows render no element either; they are the package's own, under React's
// names (`*fuiPivotTableCols`, `*fuiPivotTableRows`). The drag and drop
// entry's DropIndicator and DragPreview are structural in the package
// (their element exists only during a drag): here they are components
// whose host is `contents` and whose template holds the element React
// renders.
//
// The virtualization entry has no part: Rows and Row render its window,
// with their spacers, once `virtualization()` is in the Root's features.
// The element that scrolls is the Root unless the feature is given a
// `scrollElement` (a Frame, ./layout.ts).
//
// The package writes no text, and neither do these parts: the table's and
// the areas' names, the headers' labels and the cells' formatted values are
// the consumer's (the template's are in ./labels.ts).
//
// The model API (createPivotTableModel, dragAndDrop, virtualization, the
// exports, the injection functions, the types) is not re-exported: it is
// imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's class: its member's (`own`) merged with the consumer's. */
@Directive({ host: { "[class]": "classes()" } })
abstract class PivotPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: string;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * Root — the pivot table: owns the engine of its model and gives its parts
 * their subscriptions. `[fuiPivotTableRoot]="model"` forwards a model of
 * the app's own; a bare `fuiPivotTableRoot` makes one from `records`,
 * `fields`, `defaultConfig` (or `[(config)]`), `features` and
 * `aggregators`, read once. Put the field list (Areas) and the table (a
 * Frame holding a Table) inside, in any layout.
 */
@Directive({
    selector: "[fuiPivotTableRoot]",
    exportAs: "fuiPivotTableRoot",
    hostDirectives: [
        {
            directive: PivotTableRootPrimitive,
            inputs: [
                "pivotTableRoot: fuiPivotTableRoot",
                "defaultConfig",
                "config",
                "records",
                "fields",
                "aggregators",
                "features",
                "createId",
                "pageSize",
                "pivotTableRef",
            ],
            outputs: ["configChange", "announce"],
        },
    ],
    host: { "data-slot": "pivot-table" },
})
export class PivotTableRoot extends PivotPart {
    protected readonly own = pivot.root();
    /** What the root shows (a drag under way, the row layout). */
    readonly state = inject(PivotTableRootPrimitive).state;
}

/** Areas — the field list: the areas, side by side as the pivot widens. */
@Directive({
    selector: "[fuiPivotTableAreas]",
    hostDirectives: [PivotTableAreasPrimitive],
    host: { "data-slot": "pivot-table-areas" },
})
export class PivotTableAreas extends PivotPart {
    protected readonly own = pivot.areas();
}

/**
 * Area — an area (`unused`, `rows`, `cols`, `values`): a dashed box of
 * chips that a drag outlines. A `*pivotTableAreaItem="let item"` inside
 * renders each item. Name it (`aria-label`, or `aria-labelledby` its
 * AreaLabel). Put its DropIndicator inside; `#area="fuiPivotTableArea"`
 * gives its `state()` (`empty`, `dropTarget`).
 */
@Directive({
    selector: "[fuiPivotTableArea]",
    exportAs: "fuiPivotTableArea",
    hostDirectives: [
        {
            directive: PivotTableAreaPrimitive,
            inputs: ["pivotTableArea: fuiPivotTableArea"],
        },
    ],
    host: { "data-slot": "pivot-table-area" },
})
export class PivotTableArea extends PivotPart {
    protected readonly own = pivot.area();
    /** What the area shows. */
    readonly state = inject(PivotTableAreaPrimitive).state;
}

/**
 * Field — a field in an area: a chip. Its label and its controls (a
 * FieldFilter) are the consumer's. With dragAndDrop() it is a tab stop of
 * its own that the pointer drags and Space grabs.
 */
@Directive({
    selector: "[fuiPivotTableField]",
    exportAs: "fuiPivotTableField",
    hostDirectives: [
        {
            directive: PivotTableFieldPrimitive,
            inputs: ["pivotTableField: fuiPivotTableField"],
        },
    ],
    host: { "data-slot": "pivot-table-field" },
})
export class PivotTableField extends PivotPart {
    protected readonly own = pivot.field();
    /** What the field shows. */
    readonly state = inject(PivotTableFieldPrimitive).state;
}

/** Value — a value of the values area: a chip holding its ValueMenu. */
@Directive({
    selector: "[fuiPivotTableValue]",
    exportAs: "fuiPivotTableValue",
    hostDirectives: [
        {
            directive: PivotTableValuePrimitive,
            inputs: ["pivotTableValue: fuiPivotTableValue"],
        },
    ],
    host: { "data-slot": "pivot-table-value" },
})
export class PivotTableValue extends PivotPart {
    protected readonly own = pivot.value();
    /** What the value shows. */
    readonly state = inject(PivotTableValuePrimitive).state;
}

/**
 * Table — the table (a `table`): a treegrid (compact) or a grid (tabular),
 * one tab stop. Name it (`aria-label`). Put it in a Frame, which scrolls it.
 */
@Directive({
    selector: "[fuiPivotTableTable]",
    hostDirectives: [PivotTableTablePrimitive],
    host: { "data-slot": "pivot-table-table" },
})
export class PivotTableTable extends PivotPart {
    protected readonly own = pivot.table();
}

/**
 * Head — the head (a `thead`): put `*fuiPivotTableCols` inside. Over the
 * row headers when it is sticky (virtualization()).
 */
@Directive({
    selector: "[fuiPivotTableHead]",
    hostDirectives: [PivotTableHeadPrimitive],
    host: { "data-slot": "pivot-table-head" },
})
export class PivotTableHead extends PivotPart {
    protected readonly own = pivot.head();
}

/** Body — the body (a `tbody`): put `*fuiPivotTableRows` inside. */
@Directive({
    selector: "[fuiPivotTableBody]",
    hostDirectives: [PivotTableBodyPrimitive],
    host: { "data-slot": "pivot-table-body" },
})
export class PivotTableBody {}

/**
 * Row — a row (a `tr`, its index from Cols or Rows): a
 * `*pivotTableRowCell="let cell"` inside renders each of its parts (a
 * Corner, a HeaderCell or a Cell). Opaque, with a row's hover; `soft` on
 * the grand total.
 */
@Directive({
    selector: "[fuiPivotTableRow]",
    exportAs: "fuiPivotTableRow",
    hostDirectives: [
        {
            directive: PivotTableRowPrimitive,
            inputs: ["pivotTableRow: fuiPivotTableRow"],
        },
    ],
    host: { "data-slot": "pivot-table-row" },
})
export class PivotTableRow extends PivotPart {
    protected readonly own = pivot.row();
    /** What the row shows. */
    readonly state = inject(PivotTableRowPrimitive).state;
}

/** Corner — the corner (a `td`) above the row headers: the head's fill. */
@Directive({
    selector: "[fuiPivotTableCorner]",
    hostDirectives: [PivotTableCornerPrimitive],
    host: { "data-slot": "pivot-table-corner" },
})
export class PivotTableCorner extends PivotPart {
    protected readonly own = pivot.corner();
}

// A compact row header's depth: its key's length past the first level (a
// tabular header sits in a column per level, unindented).
function depthOf(state: HeaderCellState): number {
    return state.axis === "rows" && state.level === 0
        ? Math.max(state.key.length - 1, 0)
        : 0;
}

/**
 * HeaderCell — a header cell (a `th`, `[fuiPivotTableHeaderCell]="cell"`):
 * a column header on the head's fill, or a row header indented by its
 * depth (`--pivot-depth`, set here from its state). Its content — a
 * HeaderLabel with a Toggle and the key's label — is the consumer's;
 * `#header="fuiPivotTableHeaderCell"` gives its `state()`.
 */
@Directive({
    selector: "[fuiPivotTableHeaderCell]",
    exportAs: "fuiPivotTableHeaderCell",
    hostDirectives: [
        {
            directive: PivotTableHeaderCellPrimitive,
            inputs: ["pivotTableHeaderCell: fuiPivotTableHeaderCell"],
        },
    ],
    host: {
        "data-slot": "pivot-table-header-cell",
        "[style.--pivot-depth]": "depth()",
    },
})
export class PivotTableHeaderCell extends PivotPart {
    protected readonly own = pivot.headerCell();
    /** What the header cell shows. */
    readonly state = inject(PivotTableHeaderCellPrimitive).state;
    protected readonly depth = computed(() => depthOf(this.state()));
}

/**
 * Cell — a value cell (a `td`, `[fuiPivotTableCell]="cell"`): its
 * formatted value, the consumer's, at the inline end;
 * `#value="fuiPivotTableCell"` gives its `state()`.
 */
@Directive({
    selector: "[fuiPivotTableCell]",
    exportAs: "fuiPivotTableCell",
    hostDirectives: [
        {
            directive: PivotTableCellPrimitive,
            inputs: ["pivotTableCell: fuiPivotTableCell"],
        },
    ],
    host: { "data-slot": "pivot-table-cell" },
})
export class PivotTableCell extends PivotPart {
    protected readonly own = pivot.cell();
    /** What the cell shows. */
    readonly state = inject(PivotTableCellPrimitive).state;
}

/**
 * Cols — the head's rows, one per column header level: a template inside
 * the Head (`<tr *fuiPivotTableCols="let rowIndex"
 * [fuiPivotTableRow]="rowIndex">`). It renders no element: the package's
 * own.
 */
@Directive({
    selector: "[fuiPivotTableCols]",
    hostDirectives: [PivotTableColsPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: a directive, whose static guard types its template's context for Angular's compiler
export class PivotTableCols {
    static ngTemplateContextGuard(
        _directive: PivotTableCols,
        _context: unknown,
    ): _context is ColsContext {
        return true;
    }
}

/**
 * Rows — the body's rows, one per visible row line (or the virtual
 * window's): a template inside the Body (`<tr *fuiPivotTableRows="let row"
 * [fuiPivotTableRow]="row.rowIndex">`). It renders no element: the
 * package's own.
 */
@Directive({
    selector: "[fuiPivotTableRows]",
    hostDirectives: [PivotTableRowsPrimitive],
})
// biome-ignore lint/complexity/noStaticOnlyClass: a directive, whose static guard types its template's context for Angular's compiler
export class PivotTableRows {
    static ngTemplateContextGuard(
        _directive: PivotTableRows,
        _context: unknown,
    ): _context is RowsContext {
        return true;
    }
}

/**
 * DropIndicator — where a drag would drop, from the drag and drop entry:
 * put one inside each area (`<span fuiPivotTableDropIndicator></span>`, or
 * `[area]` to name another). Rendered only while a drag points at its area
 * (never without dragAndDrop()).
 */
@Component({
    selector: "[fuiPivotTableDropIndicator]",
    imports: [DropIndicatorPrimitive],
    host: { class: "contents" },
    template: `<div *pivotTableDropIndicator="area()" data-slot="pivot-table-drop-indicator" [class]="classes()"></div>`,
})
export class PivotTableDropIndicator {
    /** Its area (default: the enclosing Area's). */
    readonly area = input<AreaName | "">("");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(pivot.dropIndicator(), this.userClass()),
    );
}

/**
 * DragPreview — what follows the pointer during a pointer drag, from the
 * drag and drop entry: the field's chip, lifted. Put one inside the Root;
 * its content (the field's label) is the consumer's `<ng-template
 * let-drag>` inside it, with the drag's state (`drag.field`, `drag.from`).
 */
@Component({
    selector: "[fuiPivotTableDragPreview]",
    imports: [DragPreviewPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<div *pivotTableDragPreview="let drag" data-slot="pivot-table-drag-preview" [class]="classes()"><ng-container [ngTemplateOutlet]="content() ?? null" [ngTemplateOutletContext]="{ $implicit: drag }" /></div>`,
})
export class PivotTableDragPreview {
    protected readonly content = contentChild(TemplateRef);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(pivot.dragPreview(), this.userClass()),
    );
}
