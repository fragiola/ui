import type { Column } from "@fragiola/data-grid-react";
import { useLocalRows } from "@fragiola/data-grid-react/local";
import { navigation } from "@fragiola/data-grid-react/navigation";
import { pagination } from "@fragiola/data-grid-react/pagination";
import { rowSelection } from "@fragiola/data-grid-react/row-selection";
import { sorting } from "@fragiola/data-grid-react/sorting";
import { Badge } from "#/components/atoms/badge";
import { DataGrid } from "#/components/ui/data-grid";
import { useTone } from "../card";

// Data Grid's panel: 300 orders, sorted, selected and paged.

type Order = { id: number; customer: string; status: string; total: number };
const CUSTOMERS = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark"];
const STATUSES = ["Paid", "Pending", "Refunded"];
const ORDERS: Order[] = Array.from({ length: 300 }, (_, i) => ({
    id: 5001 + i,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length] ?? "",
    status: STATUSES[(i * 7) % STATUSES.length] ?? "",
    total: 40 + ((i * 397) % 2400),
}));
const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export function Orders() {
    const { action } = useTone();
    const columns: Column<Order>[] = [
        { key: "id", name: "Order", width: 80, flex: 1, sortable: true },
        {
            key: "customer",
            name: "Customer",
            width: 110,
            flex: 2,
            sortable: true,
        },
        {
            key: "status",
            name: "Status",
            width: 110,
            flex: 1,
            sortable: true,
            renderCell: ({ row }) => (
                <Badge
                    variant={row.status === "Paid" ? "soft" : "outline"}
                    className={row.status === "Paid" ? action : undefined}
                >
                    {row.status}
                </Badge>
            ),
        },
        {
            key: "total",
            name: "Total",
            width: 110,
            flex: 1,
            sortable: true,
            renderCell: ({ row }) => money.format(row.total),
        },
    ];
    const features = [navigation(), sorting(), rowSelection(), pagination()];
    const local = useLocalRows(ORDERS, columns, { features, pageSize: 25 });
    // The grid fills the panel above its pager: the body scrolls, the pager
    // stays inside the panel, on the panel's inset (`px-3`). The columns flex (`flex` shares over their
    // base `width`), so they span the whole width at any panel size.
    return (
        <div className="flex h-full flex-col [&>[data-slot=data-grid-pagination]]:px-3">
            <DataGrid.Template.Simple
                features={features}
                {...local.props}
                columns={columns}
                rowKey={(order) => order.id}
                rowSelection="multiple"
                aria-label="Orders"
                className="min-h-0 flex-1 rounded-none border-0 border-b"
            />
        </div>
    );
}
