"use client";

import {
    type BodyRow,
    type CellState,
    type GridCell,
    type HeaderCellState,
    usePivotTableState,
} from "@fragiola/pivot-table-react";
import { createContext, type KeyboardEvent, useContext } from "react";
import { formatValue, keyLabel, valueLabel } from "#/blocks/data-04/data";
import { PivotTable } from "#/ui/pivot-table";

/** Opens the records of a value cell, by its row line and column line. */
type Drill = (row: number, col: number) => void;

const DrillContext = createContext<Drill>(() => {});

// The report as a table, composed from the pivot's parts like its
// template: the column headers over the row headers (a group's with its
// collapse toggle) and the value cells, revenue in dollars. A value cell
// opens its records (`onDrill`) on a press, or on Enter while it has the
// table's roving focus. The row and column labels are the fields'.
export function ReportTable({
    label,
    onDrill,
}: {
    label: string;
    onDrill: Drill;
}) {
    return (
        <DrillContext.Provider value={onDrill}>
            <PivotTable.Frame className="max-h-[32rem]">
                <PivotTable.Table aria-label={label}>
                    <PivotTable.Head>
                        <PivotTable.Cols>{renderHeadRow}</PivotTable.Cols>
                    </PivotTable.Head>
                    <PivotTable.Body>
                        <PivotTable.Rows>{renderBodyRow}</PivotTable.Rows>
                    </PivotTable.Body>
                </PivotTable.Table>
            </PivotTable.Frame>
        </DrillContext.Provider>
    );
}

// The children functions read only their argument (and the context), so
// they live outside the component: each is called again only for an item
// that changed.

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
    return <ValueCell cell={cell} />;
}

function ValueCell({ cell }: { cell: Extract<GridCell, { part: "cell" }> }) {
    const drill = useContext(DrillContext);
    return (
        <PivotTable.Cell
            cell={cell}
            aria-haspopup="dialog"
            className="cursor-pointer"
            onClick={() => drill(cell.row, cell.col)}
            onKeyDown={(event: KeyboardEvent) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                drill(cell.row, cell.col);
            }}
        >
            {renderValue}
        </PivotTable.Cell>
    );
}

const renderValue = (state: CellState) => <ValueText state={state} />;

// A cell's value, in dollars when its value adds revenue up.
function ValueText({ state }: { state: CellState }) {
    const money = usePivotTableState((model) =>
        Boolean(
            model
                .get("pivot-table-json")
                .values.find((value) => value.id === state.valueId)
                ?.fields.includes("revenue"),
        ),
    );
    return formatValue(state.value, state.kind, money);
}

const renderHeader = (state: HeaderCellState) => <Header state={state} />;

// A header's label — "Total", a value's "Sum of Revenue", a subtotal's
// "Europe total", else its key — after its collapse toggle.
function Header({ state }: { state: HeaderCellState }) {
    const label = usePivotTableState((model) => {
        if (state.kind === "total") return "Total";
        if (state.kind === "value") {
            const value = model
                .get("pivot-table-json")
                .values.find((each) => each.id === state.valueId);
            return value ? valueLabel(value) : "";
        }
        const last = keyLabel(state.key.at(-1));
        return state.kind === "subtotal" ? `${last} total` : last;
    });
    return (
        <PivotTable.HeaderLabel>
            <PivotTable.Toggle header={state} label={label} />
            {label}
        </PivotTable.HeaderLabel>
    );
}
