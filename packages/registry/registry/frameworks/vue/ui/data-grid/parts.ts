import { DataGrid as DataGridPrimitive } from "@fragiola/data-grid-vue";

// Data Grid's parts, styled, in Vue (React's: ui/data-grid/parts.tsx).
// Virtualization, the keys, the active cell, the column model and every
// feature's behaviour come from @fragiola/data-grid-vue; appearance comes
// from the `sheet` family. Each part wraps the primitive of the same name
// and only adds its member's classes — `as`, the `#render` slot, listeners
// and the rest fall through untouched. `class` is a value: the Vue package
// has no function form of it (a state is styled from the part's `data-*`
// attributes, or read in the `#render` slot). `HeaderRows`, `HeaderCells`,
// `Rows` and `Cells` render no element of their own: they are the
// package's, unchanged.
//
// Two pieces the package leaves to the app are parts here too: a header
// cell's Label (its name and sort indicator, on one line) and Title (the
// name, truncated). Template.Simple puts them in each header cell.
//
// The model API (useDataGrid, useDataGridRef, the features, useLocalRows,
// the composables, the types) is not re-exported: it is imported from the
// package, the single source for it.

// The header rows, one per level of column groups: a scoped slot, no
// element, no style.
const HeaderRows = DataGridPrimitive.HeaderRows;

// A header row's cells: a scoped slot, no element, no style.
const HeaderCells = DataGridPrimitive.HeaderCells;

// The rendered rows: a scoped slot, no element, no style.
const Rows = DataGridPrimitive.Rows;

// A row's cells: a scoped slot, no element, no style.
const Cells = DataGridPrimitive.Cells;

export { default as Body } from "./data-grid-body.vue";
export { default as Cell } from "./data-grid-cell.vue";
export { default as Empty } from "./data-grid-empty.vue";
export { default as Grid } from "./data-grid-grid.vue";
export { default as Header } from "./data-grid-header.vue";
export { default as HeaderCell } from "./data-grid-header-cell.vue";
export { default as HeaderLabel } from "./data-grid-header-label.vue";
export { default as HeaderRow } from "./data-grid-header-row.vue";
export { default as HeaderTitle } from "./data-grid-header-title.vue";
export { default as Root } from "./data-grid-root.vue";
export { default as Row } from "./data-grid-row.vue";
export { Cells, HeaderCells, HeaderRows, Rows };
