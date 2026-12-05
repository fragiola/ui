"use client";

import { FieldFilter } from "./pivot-table/controls/field-filter";
import { Toggle } from "./pivot-table/controls/toggle";
import { ValueMenu } from "./pivot-table/controls/value-menu";
import {
    AreaEmpty,
    AreaLabel,
    FieldLabel,
    Frame,
    HeaderLabel,
    Zone,
} from "./pivot-table/layout";
import {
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
} from "./pivot-table/parts";
import { Template } from "./pivot-table/templates";

// PivotTable — a headless, accessible pivot table (records grouped down
// the rows and across the columns, aggregated in every cell, with
// subtotals and grand totals, collapsible groups, filters, a field list
// whose fields drag between its areas, a roving focus over the table,
// virtualization and TSV/CSV/JSON exports) from
// @fragiola/pivot-table-react, styled by the `pivot` family. A special
// component: a styled layer over a published package, installed with one
// command.
//
// One export, `PivotTable`: the package's parts under the same names
// (Root, Areas, Area, Field, Value, Table, Head, Cols, Rows, Row, Corner,
// HeaderCell, Body, Cell) and its drag and drop entry's DropIndicator and
// DragPreview, each wearing its `pivot` member, plus the layout pieces the
// package leaves to the app (Frame, Zone, AreaLabel, AreaEmpty, FieldLabel,
// HeaderLabel). Then the controls the package leaves to the app, composed
// from the registry and wired by its part hooks: Toggle (Clickable,
// `useGroupToggle`), FieldFilter (Popover, Field, Input, Checkbox,
// `useFieldFilter`) and ValueMenu (Popover, Select, `useValueControls`).
// The model, the features, the exports and the part hooks are the
// package's:
//
//   import { createPivotTableModel } from "@fragiola/pivot-table-react";
//   import { dragAndDrop } from "@fragiola/pivot-table-react/drag-and-drop";
//   import { virtualization } from "@fragiola/pivot-table-react/virtualization";
//   import { toTsv } from "@fragiola/pivot-table-react/export";
//
// PivotTable.Template.Simple renders a whole pivot table from its records
// and fields; the parts are there for the pivot that outgrows it.
//
// See the parts for what each one adds, and families/pivot.ts for why it
// looks the way it does.

export const PivotTable = {
    Template,
    Root,
    Areas,
    Area,
    Field,
    Value,
    Table,
    Head,
    Cols,
    Rows,
    Row,
    Corner,
    HeaderCell,
    Body,
    Cell,
    DropIndicator,
    DragPreview,
    Frame,
    Zone,
    AreaLabel,
    AreaEmpty,
    FieldLabel,
    HeaderLabel,
    Toggle,
    FieldFilter,
    ValueMenu,
};
