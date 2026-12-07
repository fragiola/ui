import { PivotTableFieldFilter } from "#/ui/pivot-table/controls/field-filter";
import { PivotTableToggle } from "#/ui/pivot-table/controls/toggle";
import { PivotTableValueMenu } from "#/ui/pivot-table/controls/value-menu";
import {
    PivotTableAreaEmpty,
    PivotTableAreaLabel,
    PivotTableFieldLabel,
    PivotTableFrame,
    PivotTableHeaderLabel,
    PivotTableZone,
} from "#/ui/pivot-table/layout";
import {
    PivotTableArea,
    PivotTableAreas,
    PivotTableBody,
    PivotTableCell,
    PivotTableCols,
    PivotTableCorner,
    PivotTableDragPreview,
    PivotTableDropIndicator,
    PivotTableField,
    PivotTableHead,
    PivotTableHeaderCell,
    PivotTableRoot,
    PivotTableRow,
    PivotTableRows,
    PivotTableTable,
    PivotTableValue,
} from "#/ui/pivot-table/parts";
import { PivotTableTemplateSimple } from "#/ui/pivot-table/templates";

// PivotTable — a headless, accessible pivot table (records grouped down
// the rows and across the columns, aggregated in every cell, with
// subtotals and grand totals, collapsible groups, filters, a field list
// whose fields drag between its areas, a roving focus over the table,
// virtualization and TSV/CSV/JSON exports) from
// @fragiola/pivot-table-angular, styled by the `pivot` family, in Angular
// (React's: ui/pivot-table.tsx). A special component: a styled layer over
// a published package, installed with one command.
//
// One export, `PIVOT_TABLE`, for a component's `imports`: the package's
// parts under React's names (PivotTableRoot `[fuiPivotTableRoot]`,
// PivotTableAreas, PivotTableArea, PivotTableField, PivotTableValue,
// PivotTableTable, PivotTableHead, PivotTableCols, PivotTableRows,
// PivotTableRow, PivotTableCorner, PivotTableHeaderCell, PivotTableBody,
// PivotTableCell) and its drag and drop entry's PivotTableDropIndicator and
// PivotTableDragPreview, each wearing its `pivot` member, plus the layout
// pieces the package leaves to the app (PivotTableFrame, PivotTableZone,
// PivotTableAreaLabel, PivotTableAreaEmpty, PivotTableFieldLabel,
// PivotTableHeaderLabel). Then the controls the package leaves to the app,
// composed from the registry and wired by its injection functions:
// PivotTableToggle (Clickable, `[pivotTableGroupToggle]`),
// PivotTableFieldFilter (Popover, Field, Input, Checkbox,
// `injectFieldFilter`) and PivotTableValueMenu (Popover, Select,
// `injectValueControls`). The model, the features, the exports, the item
// templates (`*pivotTableAreaItem`, `*pivotTableRowCell`) and the
// injection functions are the package's:
//
//   import { createPivotTableModel, PivotTableAreaItem, PivotTableRowCell } from "@fragiola/pivot-table-angular";
//   import { dragAndDrop } from "@fragiola/pivot-table-angular/drag-and-drop";
//   import { virtualization } from "@fragiola/pivot-table-angular/virtualization";
//   import { toTsv } from "@fragiola/pivot-table-angular/export";
//
// PivotTableTemplateSimple (React's PivotTable.Template.Simple) renders a
// whole pivot table from its records and fields; the parts are there for
// the pivot that outgrows it.
//
// See the parts for what each one adds, and families/pivot.ts for why it
// looks the way it does.

export const PIVOT_TABLE = [
    PivotTableTemplateSimple,
    PivotTableRoot,
    PivotTableAreas,
    PivotTableArea,
    PivotTableField,
    PivotTableValue,
    PivotTableTable,
    PivotTableHead,
    PivotTableCols,
    PivotTableRows,
    PivotTableRow,
    PivotTableCorner,
    PivotTableHeaderCell,
    PivotTableBody,
    PivotTableCell,
    PivotTableDropIndicator,
    PivotTableDragPreview,
    PivotTableFrame,
    PivotTableZone,
    PivotTableAreaLabel,
    PivotTableAreaEmpty,
    PivotTableFieldLabel,
    PivotTableHeaderLabel,
    PivotTableToggle,
    PivotTableFieldFilter,
    PivotTableValueMenu,
] as const;
