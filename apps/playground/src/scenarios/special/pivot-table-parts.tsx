import type {
    AreaName,
    AreaState,
    BodyRow,
    CellState,
    GridCell,
    HeaderCellState,
    PivotTableDocumentJson,
    RenderedProps,
} from "@fragiola/pivot-table-react";
import { dragAndDrop } from "@fragiola/pivot-table-react/drag-and-drop";
import { PivotTable } from "#/components/ui/pivot-table";

// The parts composed by hand, in another arrangement than the template's:
// the field list as a column beside the table (the unused fields, then the
// rows, the columns and the values), each area labelled, "None" in the
// empty columns, the drop line in every area and the drag preview. The
// table shows every state: a collapsed group (Americas), the subtotals of
// the expanded ones, the grand totals, a missing key ("(blank)", italic)
// and a filtered field (its funnel checked). Drag a field between the
// areas, or press Space on it, the arrows, then Enter.

const RECORDS = [
    { region: "Europe", country: "France", year: 2024, units: 12 },
    { region: "Europe", country: "Spain", year: 2024, units: 8 },
    { region: "Europe", country: null, year: 2025, units: 5 },
    { region: "Americas", country: "Brazil", year: 2025, units: 9 },
    { region: "Asia", country: "Japan", year: 2024, units: 4 },
    { region: "Asia", country: "Korea", year: 2025, units: 6 },
];

const FIELDS = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "year", label: "Year" },
    { name: "units", label: "Units", areas: ["values" as const] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
    collapsed: { rows: [["Americas"]] },
    filters: { year: { include: [2024, 2025] } },
    cols: [],
};

const FEATURES = [dragAndDrop()];

const AREAS: readonly AreaName[] = ["unused", "rows", "cols", "values"];

const LABELS: Record<AreaName, string> = {
    unused: "Fields",
    rows: "Rows",
    cols: "Columns",
    values: "Values",
};

const labelOf = (name: string) =>
    FIELDS.find((field) => field.name === name)?.label ?? name;

export default function PivotTablePartsScenario() {
    return (
        <PivotTable.Root
            defaultConfig={CONFIG}
            records={RECORDS}
            fields={FIELDS}
            features={FEATURES}
            className="w-[56rem] max-w-full flex-row items-start"
        >
            <PivotTable.Areas className="w-56 shrink-0 grid-cols-1 @lg/pivot:grid-cols-1 @4xl/pivot:grid-cols-1">
                {AREAS.map((area) => (
                    <PivotTable.Zone key={area}>
                        <PivotTable.AreaLabel id={`parts-${area}`}>
                            {LABELS[area]}
                        </PivotTable.AreaLabel>
                        <PivotTable.Area
                            area={area}
                            aria-labelledby={`parts-${area}`}
                            render={renderArea}
                        >
                            {area === "values" ? renderValue : renderField}
                        </PivotTable.Area>
                    </PivotTable.Zone>
                ))}
            </PivotTable.Areas>
            <PivotTable.Frame className="flex-1">
                <PivotTable.Table aria-label="Units by region and country">
                    <PivotTable.Head>
                        <PivotTable.Cols>{renderHeadRow}</PivotTable.Cols>
                    </PivotTable.Head>
                    <PivotTable.Body>
                        <PivotTable.Rows>{renderBodyRow}</PivotTable.Rows>
                    </PivotTable.Body>
                </PivotTable.Table>
            </PivotTable.Frame>
            <PivotTable.DragPreview render={renderPreview} />
        </PivotTable.Root>
    );
}

function renderArea(props: RenderedProps, state: AreaState) {
    return (
        <div {...props}>
            {props.children}
            {state.empty ? (
                <PivotTable.AreaEmpty>None</PivotTable.AreaEmpty>
            ) : null}
            <PivotTable.DropIndicator />
        </div>
    );
}

function renderField(name: string) {
    return (
        <PivotTable.Field field={name}>
            <PivotTable.FieldLabel>{labelOf(name)}</PivotTable.FieldLabel>
            <PivotTable.FieldFilter field={name} label={labelOf(name)} />
        </PivotTable.Field>
    );
}

function renderValue(valueId: string) {
    return (
        <PivotTable.Value valueId={valueId}>
            <PivotTable.ValueMenu valueId={valueId} fields={FIELDS} />
        </PivotTable.Value>
    );
}

function renderPreview(props: RenderedProps, state: { field: string }) {
    return (
        <div {...props}>
            <PivotTable.FieldLabel>
                {labelOf(state.field)}
            </PivotTable.FieldLabel>
        </div>
    );
}

function renderHeadRow(rowIndex: number) {
    return <PivotTable.Row rowIndex={rowIndex}>{renderCell}</PivotTable.Row>;
}

function renderBodyRow(row: BodyRow) {
    return (
        <PivotTable.Row rowIndex={row.rowIndex}>{renderCell}</PivotTable.Row>
    );
}

function renderCell(cell: GridCell) {
    if (cell.part === "corner") return <PivotTable.Corner />;
    if (cell.part === "header-cell") {
        return (
            <PivotTable.HeaderCell cell={cell}>
                {renderHeader}
            </PivotTable.HeaderCell>
        );
    }
    return <PivotTable.Cell cell={cell}>{renderValueCell}</PivotTable.Cell>;
}

const renderHeader = (state: HeaderCellState) => <Header state={state} />;

const renderValueCell = (state: CellState) =>
    state.value === null ? "" : String(state.value);

function Header({ state }: { state: HeaderCellState }) {
    const key = state.key.at(-1);
    const label =
        state.kind === "total"
            ? "Total"
            : key === null || key === undefined
              ? "(blank)"
              : String(key);
    return (
        <PivotTable.HeaderLabel>
            <PivotTable.Toggle header={state} label={label} />
            {label}
        </PivotTable.HeaderLabel>
    );
}
