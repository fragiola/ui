import { PivotTable as PivotTablePrimitive } from "@fragiola/pivot-table-vue";

// The pivot table's parts, styled, in Vue (React's: parts.tsx). The model,
// the computation, the table's keyboard (one tab stop, a roving focus over
// its headers and cells), the collapse, the filters, drag and drop and
// virtualization come from @fragiola/pivot-table-vue; appearance comes from
// the `pivot` family. Each part wraps the primitive of the same name and
// only adds its member's classes — `as`, the `#render` slot, listeners and
// the rest fall through untouched, and the default slot gets the part's
// state. The package's parts take no function `class`: a state's look is a
// `data-*` selector, or the `#render` slot's `state`. The drag and drop
// entry's DropIndicator and DragPreview are two of them. `Cols` and `Rows`
// render no element: they are the package's own, under the same names.
//
// The virtualization entry has no part: `PivotTable.Rows` and
// `PivotTable.Row` render its window, with their spacers, once
// `virtualization()` is in the Root's features. The element that scrolls is
// the Root unless the feature is given a `scrollElement` (a Frame, ./
// layout.ts).
//
// The package writes no text, and neither do these parts: the table's and
// the areas' names, the headers' labels and the cells' formatted values are
// the consumer's (the template's are in ./labels.ts).
//
// The model API (createPivotTableModel, dragAndDrop, virtualization, the
// exports, the composables, the types) is not re-exported: it is imported
// from the package, the single source for it.

export { default as Area } from "./pivot-table-area.vue";
export { default as Areas } from "./pivot-table-areas.vue";
export { default as Body } from "./pivot-table-body.vue";
export { default as Cell } from "./pivot-table-cell.vue";
export { default as Corner } from "./pivot-table-corner.vue";
export { default as DragPreview } from "./pivot-table-drag-preview.vue";
export { default as DropIndicator } from "./pivot-table-drop-indicator.vue";
export { default as Field } from "./pivot-table-field.vue";
export { default as Head } from "./pivot-table-head.vue";
export { default as HeaderCell } from "./pivot-table-header-cell.vue";
export { default as Root } from "./pivot-table-root.vue";
export { default as Row } from "./pivot-table-row.vue";
export { default as Table } from "./pivot-table-table.vue";
export { default as Value } from "./pivot-table-value.vue";

// The head's rows (one per column header level) and the body's rows (one
// per visible row line, or the virtual window's): collections that render
// no element, so there is nothing to style — the package's own.
export const Cols = PivotTablePrimitive.Cols;
export const Rows = PivotTablePrimitive.Rows;
