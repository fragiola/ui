import { Component, type TemplateRef, viewChild } from "@angular/core";
import {
    type CellTemplateProps,
    type Column,
    contextOf,
    type DataGridNode,
    DataGridTemplate,
    type TemplateContext,
    templateContent,
} from "@fragiola/data-grid-angular";
import { injectLocalRows } from "@fragiola/data-grid-angular/local";
import { navigation } from "@fragiola/data-grid-angular/navigation";
import { sorting } from "@fragiola/data-grid-angular/sorting";
import { Badge } from "#/atoms/badge";
import { money, ORDERS, type Order } from "#/blocks/dashboard-01/data";
import { CARD, CardRoot } from "#/ui/card";
import { DATA_GRID } from "#/ui/data-grid";

const STATUS_PALETTE: Record<Order["status"], string> = {
    Paid: "palette-green",
    Pending: "palette-orange",
    Refunded: "palette-danger",
};

// Made once: a grid installs its features when it mounts.
const features = [navigation(), sorting()];

/** React's useId: the title's id, per card. */
let ids = 0;

type Cell = CellTemplateProps<Order>;

// The latest orders in a Data Grid: click a header to sort by it (Ctrl or
// ⌘ adds a column), Tab in and move with the arrows. The rows are sorted in
// memory by the package's `injectLocalRows`. The grid is its own scroll
// container both ways, so on a phone its columns scroll inside it and the
// page never does. The host is the card (`<div fuiRecentOrders>`).
//
// The cells React renders are templates here, declared below and handed to
// the columns with their context (the package's `templateContent`).
@Component({
    selector: "[fuiRecentOrders]",
    imports: [Badge, CARD, DATA_GRID, DataGridTemplate],
    hostDirectives: [CardRoot],
    host: { class: "min-w-0" },
    template: `
        <ng-template #statusCell [dataGridTemplate]="cellContext" let-row="row">
            <span fuiBadge variant="outline" [class]="palettes[row.status]">{{ row.status }}</span>
        </ng-template>
        <ng-template #totalCell [dataGridTemplate]="cellContext" let-row="row">
            <span [class]="numeric">{{ money.format(row.total) }}</span>
        </ng-template>
        <div fuiCardHeader>
            <h2 fuiCardTitle [id]="titleId">Recent orders</h2>
            <p fuiCardDescription>The last {{ orders.length }} orders across every channel.</p>
        </div>
        <div fuiCardContent>
            <div
                fuiDataGridTemplateSimple
                [features]="features"
                [localRows]="local"
                [columns]="columns"
                [rowKey]="rowKey"
                [aria-labelledby]="titleId"
                [class]="gridClass"
            ></div>
        </div>
    `,
})
export class RecentOrders {
    protected readonly orders = ORDERS;
    protected readonly money = money;
    protected readonly palettes = STATUS_PALETTE;
    protected readonly features = features;
    protected readonly numeric = "tabular-nums";
    protected readonly gridClass = "h-80";
    protected readonly titleId = `dashboard-01-orders-${ids++}`;
    protected readonly cellContext = contextOf<Cell>();
    private readonly statusCell =
        viewChild.required<TemplateRef<TemplateContext<Cell>>>("statusCell");
    private readonly totalCell =
        viewChild.required<TemplateRef<TemplateContext<Cell>>>("totalCell");

    // The same columns between renders, as the Root wants them: two cells
    // are templates of this component.
    protected readonly columns: Column<Order, DataGridNode>[] = [
        { key: "id", name: "Order", width: 90, sortable: true },
        {
            key: "customer",
            name: "Customer",
            width: 180,
            flex: 2,
            sortable: true,
        },
        {
            key: "status",
            name: "Status",
            width: 120,
            sortable: true,
            renderCell: (props) => templateContent(this.statusCell(), props),
        },
        { key: "date", name: "Date", width: 100, sortable: true },
        {
            key: "total",
            name: "Total",
            width: 110,
            sortable: true,
            renderCell: (props) => templateContent(this.totalCell(), props),
        },
    ];

    protected readonly local = injectLocalRows(ORDERS, this.columns, {
        features,
        defaultSortColumns: [{ columnKey: "id", direction: "descending" }],
    });
    protected readonly rowKey = (order: Order) => order.id;
}
