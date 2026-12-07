import { CellEditor } from "./features/cell-editor";
import { ColumnResizer } from "./features/column-resizer";
import { HeaderFilter } from "./features/header-filter";
import { Pagination } from "./features/pagination";
import { SelectAllCell, SelectCell } from "./features/row-selection";
import { SortIndicator } from "./features/sort-indicator";
import {
    Body,
    Cell,
    Cells,
    Empty,
    Grid,
    Header,
    HeaderCell,
    HeaderCells,
    HeaderLabel,
    HeaderRow,
    HeaderRows,
    HeaderTitle,
    Root,
    Row,
    Rows,
} from "./parts";
import { Template } from "./templates";

// DataGrid — a virtualized data grid (rows and columns windowed on both
// axes, the keys and the active cell, column groups, loading rows, RTL)
// from @fragiola/data-grid-vue, styled by the `sheet` family, in Vue
// (React's: ui/data-grid.tsx). A special component: a styled layer over a
// published package, installed with one command.
//
// One export, `DataGrid`: the package's parts under the same names (Root,
// Grid, Header, HeaderRows, HeaderRow, HeaderCells, HeaderCell, Body, Rows,
// Row, Cells, Cell, Empty), each wearing its `sheet` member, plus a header
// cell's Label and Title. Then a piece per common feature, each rendering
// nothing unless the grid installed its feature: SortIndicator (sorting),
// ColumnResizer (columnResize), SelectCell and SelectAllCell
// (rowSelection), HeaderFilter (filtering), CellEditor (editing) and
// Pagination (pagination); pinned columns (columnPinning) need no piece,
// their cells carry it. The model, the features and rows in memory are the
// package's:
//
//   import { useDataGrid } from "@fragiola/data-grid-vue";
//   import { sorting } from "@fragiola/data-grid-vue/sorting";
//   import { useLocalRows } from "@fragiola/data-grid-vue/local";
//
// DataGrid.Template.Simple renders a whole grid from its columns and rows,
// with the pieces of the features installed; the parts are there for the
// grid that outgrows it.
//
// See the parts for what each one adds, and families/sheet.ts for why it
// looks the way it does.

export const DataGrid = {
    Template,
    Root,
    Grid,
    Header,
    HeaderRows,
    HeaderRow,
    HeaderCells,
    HeaderCell,
    HeaderLabel,
    HeaderTitle,
    Body,
    Rows,
    Row,
    Cells,
    Cell,
    Empty,
    SortIndicator,
    ColumnResizer,
    SelectCell,
    SelectAllCell,
    HeaderFilter,
    CellEditor,
    Pagination,
};
