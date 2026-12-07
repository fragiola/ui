import { DataGridCellEditor } from "#/ui/data-grid/features/cell-editor";
import { DataGridColumnResizer } from "#/ui/data-grid/features/column-resizer";
import { DataGridHeaderFilter } from "#/ui/data-grid/features/header-filter";
import { DataGridPagination } from "#/ui/data-grid/features/pagination";
import {
    DataGridSelectAllCell,
    DataGridSelectCell,
} from "#/ui/data-grid/features/row-selection";
import { DataGridSortIndicator } from "#/ui/data-grid/features/sort-indicator";
import {
    DataGridBody,
    DataGridCell,
    DataGridCells,
    DataGridEmpty,
    DataGridGrid,
    DataGridHeader,
    DataGridHeaderCell,
    DataGridHeaderCells,
    DataGridHeaderLabel,
    DataGridHeaderRow,
    DataGridHeaderRows,
    DataGridHeaderTitle,
    DataGridRoot,
    DataGridRow,
    DataGridRows,
} from "#/ui/data-grid/parts";
import { DataGridTemplateSimple } from "#/ui/data-grid/templates";

// DataGrid — a virtualized data grid (rows and columns windowed on both
// axes, the keys and the active cell, column groups, loading rows, RTL)
// from @fragiola/data-grid-angular, styled by the `sheet` family, in
// Angular (React's: ui/data-grid.tsx). A special component: a styled layer
// over a published package, installed with one command.
//
// One export, `DATA_GRID`, for a component's `imports`: the package's parts
// under the same names, prefixed (DataGridRoot `[fuiDataGridRoot]`,
// DataGridGrid, DataGridHeader, DataGridHeaderRows, DataGridHeaderRow,
// DataGridHeaderCells, DataGridHeaderCell, DataGridBody, DataGridRows,
// DataGridRow, DataGridCells, DataGridCell, DataGridEmpty), each wearing its
// `sheet` member, plus a header cell's Label and Title. Then a piece per
// common feature, each rendering nothing unless the grid installed its
// feature: SortIndicator (sorting), ColumnResizer (columnResize),
// SelectCell and SelectAllCell (rowSelection), HeaderFilter (filtering),
// CellEditor (editing) and Pagination (pagination); pinned columns
// (columnPinning) need no piece, their cells carry it. The Root takes the
// features' inputs and outputs (it applies their directives), as React's
// Root takes their props. The model, the features and rows in memory are
// the package's:
//
//   import { createDataGridRef, templateContent } from "@fragiola/data-grid-angular";
//   import { sorting } from "@fragiola/data-grid-angular/sorting";
//   import { injectLocalRows } from "@fragiola/data-grid-angular/local";
//
// DataGridTemplateSimple (React's DataGrid.Template.Simple) renders a whole
// grid from its columns and rows, with the pieces of the features
// installed; the parts are there for the grid that outgrows it.
//
// The pieces are imported through the alias (`#/ui/data-grid/parts`, never
// a relative path): Angular's compiler writes an app's import of a directive
// from the module it reached it through, and this file exports only the
// array.
//
// See the parts for what each one adds, and families/sheet.ts for why it
// looks the way it does.

export const DATA_GRID = [
    DataGridTemplateSimple,
    DataGridRoot,
    DataGridGrid,
    DataGridHeader,
    DataGridHeaderRows,
    DataGridHeaderRow,
    DataGridHeaderCells,
    DataGridHeaderCell,
    DataGridHeaderLabel,
    DataGridHeaderTitle,
    DataGridBody,
    DataGridRows,
    DataGridRow,
    DataGridCells,
    DataGridCell,
    DataGridEmpty,
    DataGridSortIndicator,
    DataGridColumnResizer,
    DataGridSelectCell,
    DataGridSelectAllCell,
    DataGridHeaderFilter,
    DataGridCellEditor,
    DataGridPagination,
] as const;
