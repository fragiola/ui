"use client";

import {
    type BodyRow,
    type CellState,
    type FieldConfig,
    type GridCell,
    type HeaderCellState,
    type PivotTableDocumentJson,
    usePivotTableState,
} from "@fragiola/pivot-table-react";
import { virtualization } from "@fragiola/pivot-table-react/virtualization";
import { useMemo, useRef } from "react";
import { PivotTable } from "#/components/ui/pivot-table";

// A large pivot table, virtualized: 5,760 orders grouped by region,
// country, product and month — over three thousand lines — of which only the
// lines in view (and a few past each edge) are in the page.
// `virtualization()` from the package's own entry does it: the table's
// Frame is the element that scrolls (its `scrollElement`, with a height),
// the head and the row headers stay in view, and the keyboard still goes
// everywhere (PageDown moves a screen). Composed from the parts: the
// table alone, with no field list.

type Order = {
    region: string;
    country: string;
    product: string;
    month: number;
    year: number;
    units: number;
};

const REGIONS = {
    Europe: ["France", "Germany", "Italy", "Spain", "Poland", "Sweden"],
    Americas: ["Brazil", "Canada", "Chile", "Mexico", "Peru", "USA"],
    Asia: ["China", "India", "Japan", "Korea", "Vietnam", "Thailand"],
    Africa: ["Egypt", "Ghana", "Kenya", "Morocco", "Nigeria", "Senegal"],
} as const;

const PRODUCTS = [
    "Bike",
    "Helmet",
    "Lock",
    "Light",
    "Pump",
    "Bottle",
    "Gloves",
    "Bag",
    "Bell",
    "Mirror",
] as const;

const ORDERS: Order[] = Object.entries(REGIONS).flatMap(
    ([region, countries], r) =>
        countries.flatMap((country, c) =>
            PRODUCTS.flatMap((product, p) =>
                [2024, 2025].flatMap((year, y) =>
                    Array.from({ length: 12 }, (_, m) => ({
                        region,
                        country,
                        product,
                        month: m + 1,
                        year,
                        units:
                            1 + ((r * 7 + c * 11 + p * 13 + m * 17 + y) % 40),
                    })),
                ),
            ),
        ),
);

const FIELDS: readonly FieldConfig[] = [{ name: "units", areas: ["values"] }];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country", "product", "month"],
    cols: ["year"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
};

const UNITS = new Intl.NumberFormat();

export default function PivotTableLarge() {
    const frame = useRef<HTMLDivElement>(null);
    // read once, at mount: the frame is the element that scrolls
    const features = useMemo(
        () => [
            virtualization({
                estimateRowSize: 36,
                overscan: 6,
                scrollElement: () => frame.current,
            }),
        ],
        [],
    );
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <PivotTable.Root
                defaultConfig={CONFIG}
                records={ORDERS}
                fields={FIELDS}
                features={features}
            >
                <p className="text-sm text-palette-accent/85">
                    {UNITS.format(ORDERS.length)} orders, by region, country,
                    product and month.
                </p>
                <PivotTable.Frame ref={frame} className="h-96">
                    <PivotTable.Table aria-label="Units by region, country, product and month">
                        <PivotTable.Head>
                            <PivotTable.Cols>{renderHeadRow}</PivotTable.Cols>
                        </PivotTable.Head>
                        <PivotTable.Body>
                            <PivotTable.Rows>{renderBodyRow}</PivotTable.Rows>
                        </PivotTable.Body>
                    </PivotTable.Table>
                </PivotTable.Frame>
            </PivotTable.Root>
        </div>
    );
}

// The children functions read only their argument: outside the component,
// so the package calls them again only for the lines that enter the window.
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
    return <PivotTable.Cell cell={cell}>{renderValue}</PivotTable.Cell>;
}

const MONTHS = new Intl.DateTimeFormat("en", { month: "long" });

/** A key's label: a month's name at the month level, else the key. */
function keyText(state: HeaderCellState, fields: readonly string[]): string {
    if (state.kind === "total") return "Total";
    const key = state.key.at(-1);
    if (fields[state.key.length - 1] === "month" && typeof key === "number") {
        return MONTHS.format(new Date(2024, key - 1, 1));
    }
    return String(key);
}

const renderHeader = (state: HeaderCellState) => <Header state={state} />;

function Header({ state }: { state: HeaderCellState }) {
    const label = usePivotTableState((model) =>
        keyText(state, model.get("pivot-table-json")[state.axis]),
    );
    return (
        <PivotTable.HeaderLabel>
            <PivotTable.Toggle header={state} label={label} />
            {label}
        </PivotTable.HeaderLabel>
    );
}

const renderValue = (state: CellState) =>
    typeof state.value === "number" ? UNITS.format(state.value) : "";
