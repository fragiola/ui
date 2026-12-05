"use client";

import {
    type AnyFeature,
    type AreaProps,
    type AreasProps,
    type BodyProps,
    type CellProps,
    type CornerProps,
    type DefaultTypes,
    type FieldProps,
    type HeaderCellProps,
    type HeaderCellState,
    type HeadProps,
    PivotTable as PivotTablePrimitive,
    type PivotTableTypes,
    type RootProps,
    type RowProps,
    type TableProps,
    type ValueProps,
} from "@fragiola/pivot-table-react";
import {
    DragPreview as DragPreviewPrimitive,
    type DragPreviewProps,
    DropIndicator as DropIndicatorPrimitive,
    type DropIndicatorProps,
} from "@fragiola/pivot-table-react/drag-and-drop";
import type * as React from "react";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// The pivot table's parts, styled. The model, the computation, the table's
// keyboard (one tab stop, a roving focus over its headers and cells), the
// collapse, the filters, drag and drop and virtualization come from
// @fragiola/pivot-table-react; appearance comes from the `pivot` family.
// Each part wraps the primitive of the same name and only adds its
// member's classes — `render`, `ref`, handlers, the generic types and the
// rest pass through untouched, and `className` stays a string or a
// function of the part's state. The drag and drop entry's DropIndicator and
// DragPreview are two of them. `Cols` and `Rows` render no element: they
// are the package's own, under the same names.
//
// The virtualization entry has no part: `PivotTable.Rows` and
// `PivotTable.Row` render its window, with their spacers, once
// `virtualization()` is in the Root's features. The element that scrolls is
// the Root unless the feature is given a `scrollElement` (a Frame, ../
// layout.tsx).
//
// The package writes no text, and neither do these parts: the table's and
// the areas' names, the headers' labels and the cells' formatted values are
// the consumer's (the template's are in ../labels.ts).
//
// The model API (createPivotTableModel, dragAndDrop, virtualization, the
// exports, the part hooks, the types) is not re-exported: it is imported
// from the package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win.
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// The pivot table: owns the engine of its model and gives its parts their
// subscriptions. Put the field list (Areas) and the table (a Frame holding
// a Table) inside, in any layout.
function Root<
    T extends PivotTableTypes = DefaultTypes,
    const F extends readonly AnyFeature[] = [],
>({ className, ...props }: RootProps<T, F>) {
    return (
        <PivotTablePrimitive.Root<T, F>
            data-slot="pivot-table"
            className={withClass(pivot.root(), className)}
            {...props}
        />
    );
}

// The field list: the areas, side by side as the pivot widens.
function Areas({ className, ...props }: AreasProps) {
    return (
        <PivotTablePrimitive.Areas
            data-slot="pivot-table-areas"
            className={withClass(pivot.areas(), className)}
            {...props}
        />
    );
}

// An area (`unused`, `rows`, `cols`, `values`): a dashed box of chips that
// a drag outlines. `children` renders each item (a stable function:
// declared outside the component). Name it (`aria-label`, or
// `aria-labelledby` its AreaLabel). Put its DropIndicator inside, through
// `render`.
function Area({ className, ...props }: AreaProps) {
    return (
        <PivotTablePrimitive.Area
            data-slot="pivot-table-area"
            className={withClass(pivot.area(), className)}
            {...props}
        />
    );
}

// A field in an area: a chip. Its label and its controls (a FieldFilter)
// are the consumer's. With dragAndDrop() it is a tab stop of its own that
// the pointer drags and Space grabs.
function Field<T extends PivotTableTypes = DefaultTypes>({
    className,
    ...props
}: FieldProps<T>) {
    return (
        <PivotTablePrimitive.Field<T>
            data-slot="pivot-table-field"
            className={withClass(pivot.field(), className)}
            {...props}
        />
    );
}

// A value of the values area: a chip holding its ValueMenu.
function Value<T extends PivotTableTypes = DefaultTypes>({
    className,
    ...props
}: ValueProps<T>) {
    return (
        <PivotTablePrimitive.Value<T>
            data-slot="pivot-table-value"
            className={withClass(pivot.value(), className)}
            {...props}
        />
    );
}

// The table: a treegrid (compact) or a grid (tabular), one tab stop. Name
// it (`aria-label`). Put it in a Frame, which scrolls it.
function Table({ className, ...props }: TableProps) {
    return (
        <PivotTablePrimitive.Table
            data-slot="pivot-table-table"
            className={withClass(pivot.table(), className)}
            {...props}
        />
    );
}

// The head (a `thead`): put `Cols` inside. Over the row headers when it is
// sticky (virtualization()).
function Head({ className, ...props }: HeadProps) {
    return (
        <PivotTablePrimitive.Head
            data-slot="pivot-table-head"
            className={withClass(pivot.head(), className)}
            {...props}
        />
    );
}

// The body (a `tbody`): put `Rows` inside.
function Body(props: BodyProps) {
    return <PivotTablePrimitive.Body data-slot="pivot-table-body" {...props} />;
}

// A row (a `tr`): `children` renders each of its parts (a Corner, a
// HeaderCell or a Cell). Opaque, with a row's hover; `soft` on the grand
// total.
function Row({ className, ...props }: RowProps) {
    return (
        <PivotTablePrimitive.Row
            data-slot="pivot-table-row"
            className={withClass(pivot.row(), className)}
            {...props}
        />
    );
}

// The corner (a `td`) above the row headers: the head's fill.
function Corner({ className, ...props }: CornerProps) {
    return (
        <PivotTablePrimitive.Corner
            data-slot="pivot-table-corner"
            className={withClass(pivot.corner(), className)}
            {...props}
        />
    );
}

// A compact row header's depth: its key's length past the first level (a
// tabular header sits in a column per level, unindented).
function depthOf(state: HeaderCellState): number {
    return state.axis === "rows" && state.level === 0
        ? Math.max(state.key.length - 1, 0)
        : 0;
}

// A header cell (a `th`): a column header on the head's fill, or a row
// header indented by its depth (`--pivot-depth`, set here from its state
// before the consumer's style). Its content — a HeaderLabel with a Toggle
// and the key's label — is the consumer's.
function HeaderCell({ className, style, ...props }: HeaderCellProps) {
    return (
        <PivotTablePrimitive.HeaderCell
            data-slot="pivot-table-header-cell"
            className={withClass(pivot.headerCell(), className)}
            style={(state) =>
                ({
                    "--pivot-depth": depthOf(state),
                    ...(typeof style === "function" ? style(state) : style),
                }) as React.CSSProperties
            }
            {...props}
        />
    );
}

// A value cell (a `td`): its formatted value, the consumer's, at the inline
// end.
function Cell({ className, ...props }: CellProps) {
    return (
        <PivotTablePrimitive.Cell
            data-slot="pivot-table-cell"
            className={withClass(pivot.cell(), className)}
            {...props}
        />
    );
}

// The head's rows (one per column header level) and the body's rows (one
// per visible row line, or the virtual window's): collections that render
// no element, so there is nothing to style — the package's own.
const Cols = PivotTablePrimitive.Cols;
const Rows = PivotTablePrimitive.Rows;

// Where a drag would drop, from the drag and drop entry: put one inside
// each area (through its `render`). Rendered only while a drag points at
// its area (never without dragAndDrop()).
function DropIndicator({ className, ...props }: DropIndicatorProps) {
    return (
        <DropIndicatorPrimitive
            data-slot="pivot-table-drop-indicator"
            className={withClass(pivot.dropIndicator(), className)}
            {...props}
        />
    );
}

// What follows the pointer during a pointer drag, from the drag and drop
// entry: the field's chip, lifted. Put one inside the Root; its content
// (the field's label, from `render`'s state) is the consumer's.
function DragPreview({ className, ...props }: DragPreviewProps) {
    return (
        <DragPreviewPrimitive
            data-slot="pivot-table-drag-preview"
            className={withClass(pivot.dragPreview(), className)}
            {...props}
        />
    );
}

export {
    Area,
    Areas,
    Body,
    Cell,
    Cols,
    Corner,
    DragPreview,
    DropIndicator,
    Field,
    Head,
    HeaderCell,
    Root,
    Row,
    Rows,
    Table,
    Value,
};
