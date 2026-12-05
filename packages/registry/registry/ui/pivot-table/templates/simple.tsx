"use client";

import {
    type AnyFeature,
    type AreaName,
    type AreaState,
    type BodyRow,
    type CellState,
    type DefaultTypes,
    type FieldConfig,
    type GridCell,
    type HeaderCellState,
    type PivotTableTypes,
    type RenderedProps,
    type RootProps,
    usePivotTableState,
} from "@fragiola/pivot-table-react";
import { dragAndDrop } from "@fragiola/pivot-table-react/drag-and-drop";
import * as React from "react";
import { FieldFilter } from "../controls/field-filter";
import { Toggle } from "../controls/toggle";
import { ValueMenu } from "../controls/value-menu";
import {
    AREA_LABELS,
    type FieldLabels,
    fieldLabel,
    formatValue,
    headerLabel,
    TABLE_LABEL,
} from "../labels";
import {
    AreaEmpty,
    AreaLabel,
    FieldLabel,
    Frame,
    HeaderLabel,
    Zone,
} from "../layout";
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
} from "../parts";

// PivotTable.Template.Simple — a whole pivot table in one line, from its
// records and fields:
//
//   const FIELDS = [
//       { name: "region", label: "Region" },
//       { name: "year", label: "Year" },
//       { name: "revenue", label: "Revenue", areas: ["values"] },
//   ];
//   <PivotTable.Template.Simple
//       records={sales}
//       fields={FIELDS}
//       defaultConfig={{ version: 1, rows: ["region"], cols: ["year"],
//           values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }] }}
//       aria-label="Revenue by region and year"
//   />
//
// The field list — the four areas (Fields, Rows, Columns, Values), each a
// labelled zone of chips: a field with its filter, a value with its menu,
// "None" in an empty one, a drop indicator in each — over the table in its
// frame: the corner, the column and row headers (a group's with its
// collapse toggle, a compact row header indented by its depth) and the
// value cells, formatted by their aggregator's kind. With dragAndDrop() in
// `features` (the default when none are given) the fields drag between the
// areas, with the field's chip following the pointer. It is assembled from
// the `PivotTable.*` parts and nothing else: a pivot that outgrows it
// (other words, a toolbar, the areas framing the table) copies this file
// and edits the parts. Other templates are examples to copy, never
// registry code.
//
// The model: the Root makes it from `records`, `fields` and
// `defaultConfig` (or a controlled `config`), with `features` and
// `aggregators`, read once at mount — or a `model` of the app's own is
// forwarded. Every change of the document calls `onConfigChange` with it,
// for storage or a server.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, layout.
// 3. One className, going to the main piece (Root): the palette channel.
//
// Forbidden: renderCell / cellProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 6: records, fields, defaultConfig,
// onConfigChange, aria-label (the table's name, TABLE_LABEL unless given)
// and className. Root's own props — config, model, features, aggregators,
// onAnnounce, pivotTableRef, id, … — are behaviour, forwarded via
// ...props, not template configuration. If an eighth is needed, stop and
// record it.
//
// Names: each area by its label; a field's filter "Filter <field>"; a
// group's toggle "Collapse <key>" / "Expand <key>"; a total "Total", a
// subtotal line "<key> total", the missing key "(blank)". The words are the
// layer's English defaults (../labels.ts).

const DEFAULT_FEATURES = [dragAndDrop()];

const AREAS: readonly AreaName[] = ["unused", "rows", "cols", "values"];

type SimpleProps<
    T extends PivotTableTypes = DefaultTypes,
    F extends readonly AnyFeature[] = [],
> = Omit<
    RootProps<T, F>,
    "fields" | "children" | "className" | "aria-label"
> & {
    /**
     * The fields: the model's (their datatype, the areas they may take) and
     * their labels (`label`, else the name).
     */
    fields?: readonly (FieldConfig<T> & { readonly label?: string })[];
    /** The table's name (default: TABLE_LABEL, ../labels.ts). */
    "aria-label"?: string | undefined;
    /** To the Root: the palette channel. */
    className?: string | undefined;
};

// What every part of the template reads: the fields' labels.
const Labels = React.createContext<FieldLabels>([]);

function TemplateSimple<
    T extends PivotTableTypes = DefaultTypes,
    const F extends readonly AnyFeature[] = [],
>({
    fields,
    features,
    className,
    "aria-label": ariaLabel = TABLE_LABEL,
    ...props
}: SimpleProps<T, F>) {
    const id = React.useId();
    return (
        <Labels.Provider value={(fields ?? []) as FieldLabels}>
            <Root<T, F>
                fields={fields}
                features={(features ?? DEFAULT_FEATURES) as unknown as F}
                className={className}
                {...props}
            >
                <Areas>
                    {AREAS.map((area) => (
                        <Zone key={area}>
                            <AreaLabel id={`${id}-${area}`}>
                                {AREA_LABELS[area]}
                            </AreaLabel>
                            <Area
                                area={area}
                                aria-labelledby={`${id}-${area}`}
                                render={renderArea}
                            >
                                {area === "values" ? renderValue : renderField}
                            </Area>
                        </Zone>
                    ))}
                </Areas>
                <Frame>
                    <Table aria-label={ariaLabel}>
                        <Head>
                            <Cols>{renderHeadRow}</Cols>
                        </Head>
                        <Body>
                            <Rows>{renderBodyRow}</Rows>
                        </Body>
                    </Table>
                </Frame>
                <DragPreview render={renderPreview} />
            </Root>
        </Labels.Provider>
    );
}

// The children functions and render functions read only their argument
// (and the labels, through context), so they live outside the component:
// stable, each is called again only for an item that changed.

// An area: its chips, "None" while it has none, and the line where a drag
// would drop.
function renderArea(props: RenderedProps, state: AreaState) {
    return (
        <div {...props}>
            {props.children}
            {state.empty ? <AreaEmpty>None</AreaEmpty> : null}
            <DropIndicator />
        </div>
    );
}

function renderField(name: string) {
    return (
        <Field field={name}>
            <FieldContent field={name} />
        </Field>
    );
}

// A field's chip: its label and its filter.
function FieldContent({ field }: { field: string }) {
    const label = fieldLabel(React.useContext(Labels), field);
    return (
        <>
            <FieldLabel>{label}</FieldLabel>
            <FieldFilter field={field} label={label} />
        </>
    );
}

function renderValue(valueId: string) {
    return (
        <Value valueId={valueId}>
            <ValueContent valueId={valueId} />
        </Value>
    );
}

// A value's chip: its menu, named by its label.
function ValueContent({ valueId }: { valueId: string }) {
    return <ValueMenu valueId={valueId} fields={React.useContext(Labels)} />;
}

// What follows the pointer: the field's label, in its chip.
function renderPreview(
    props: RenderedProps,
    state: { readonly field: string },
) {
    return (
        <div {...props}>
            <PreviewLabel field={state.field} />
        </div>
    );
}

function PreviewLabel({ field }: { field: string }) {
    return (
        <FieldLabel>{fieldLabel(React.useContext(Labels), field)}</FieldLabel>
    );
}

function renderHeadRow(rowIndex: number) {
    return <Row rowIndex={rowIndex}>{renderCell}</Row>;
}

function renderBodyRow(row: BodyRow) {
    return <Row rowIndex={row.rowIndex}>{renderCell}</Row>;
}

function renderCell(cell: GridCell) {
    if (cell.part === "corner") return <Corner />;
    if (cell.part === "header-cell") {
        return <HeaderCell cell={cell}>{renderHeader}</HeaderCell>;
    }
    return <Cell cell={cell}>{renderValueCell}</Cell>;
}

const renderHeader = (state: HeaderCellState) => <Header state={state} />;

const renderValueCell = (state: CellState) =>
    formatValue(state.value, state.kind);

// A header's label, after its collapse toggle when it is a group. The
// label is a selection of the model: the header renders again only when it
// changes.
function Header({ state }: { state: HeaderCellState }) {
    const fields = React.useContext(Labels);
    const label = usePivotTableState((model) =>
        headerLabel(fields, model.get("pivot-table-json"), state),
    );
    return (
        <HeaderLabel>
            <Toggle header={state} label={label} />
            {label}
        </HeaderLabel>
    );
}

export { TemplateSimple };
