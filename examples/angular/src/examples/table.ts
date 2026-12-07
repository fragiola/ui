import { Component } from "@angular/core";
import { Badge } from "#/components/atoms/badge";
import { TABLE } from "#/components/ui/table";

// An invoice list in the default look. The table carries no palette class
// and reads its roles from the floor: `line` for the rules, `soft` for the
// header, a row's hover and the selected row (INV002, `data-state`),
// `contrast` for the headings and `accent/85` for the body.
//
// The one colour is what an app would colour: each status badge wears its
// own palette class. A table has no colour props; a column, a row or a cell
// is tinted the same way, with a palette class on that element. Then the
// empty state.
type Status = "Paid" | "Pending" | "Overdue";

const STATUS_PALETTE: Record<Status, string> = {
    Paid: "palette-green",
    Pending: "palette-orange",
    Overdue: "palette-danger",
};

const invoices: Array<{
    invoice: string;
    customer: string;
    status: Status;
    method: string;
    amount: string;
}> = [
    {
        invoice: "INV001",
        customer: "Acme Corp",
        status: "Paid",
        method: "Credit Card",
        amount: "$250.00",
    },
    {
        invoice: "INV002",
        customer: "Globex",
        status: "Pending",
        method: "PayPal",
        amount: "$150.00",
    },
    {
        invoice: "INV003",
        customer: "Initech",
        status: "Overdue",
        method: "Bank Transfer",
        amount: "$350.00",
    },
    {
        invoice: "INV004",
        customer: "Umbrella",
        status: "Paid",
        method: "Credit Card",
        amount: "$450.00",
    },
    {
        invoice: "INV005",
        customer: "Hooli",
        status: "Pending",
        method: "Credit Card",
        amount: "$550.00",
    },
];

@Component({
    selector: "example-table",
    imports: [Badge, TABLE],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-8 bg-palette-base text-palette-contrast">
            <div fuiTableRoot>
                <caption fuiTableCaption>A list of recent invoices.</caption>
                <thead fuiTableHeader>
                    <tr fuiTableRow>
                        <th fuiTableHead>Invoice</th>
                        <th fuiTableHead>Customer</th>
                        <th fuiTableHead>Status</th>
                        <th fuiTableHead>Method</th>
                        <th fuiTableHead class="text-end">Amount</th>
                    </tr>
                </thead>
                <tbody fuiTableBody>
                    @for (inv of invoices; track inv.invoice) {
                        <tr fuiTableRow [attr.data-state]="inv.invoice === 'INV002' ? 'selected' : null">
                            <td fuiTableCell class="font-medium text-palette-contrast">{{ inv.invoice }}</td>
                            <td fuiTableCell>{{ inv.customer }}</td>
                            <td fuiTableCell>
                                <span fuiBadge [class]="statusPalette[inv.status]">{{ inv.status }}</span>
                            </td>
                            <td fuiTableCell>{{ inv.method }}</td>
                            <td fuiTableCell class="text-end tabular-nums">{{ inv.amount }}</td>
                        </tr>
                    }
                </tbody>
                <tfoot fuiTableFooter>
                    <tr fuiTableRow>
                        <td fuiTableCell colspan="4">Total</td>
                        <td fuiTableCell class="text-end tabular-nums">$1,750.00</td>
                    </tr>
                </tfoot>
            </div>

            <!-- no rows: one cell spans the columns -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">empty</span>
                <div fuiTableRoot>
                    <thead fuiTableHeader>
                        <tr fuiTableRow>
                            <th fuiTableHead>Invoice</th>
                            <th fuiTableHead>Customer</th>
                            <th fuiTableHead class="text-end">Amount</th>
                        </tr>
                    </thead>
                    <tbody fuiTableBody>
                        <tr fuiTableRow>
                            <td fuiTableCell colspan="3" class="h-20 text-center">No invoices yet.</td>
                        </tr>
                    </tbody>
                </div>
            </div>
        </div>
    `,
})
export default class TableExample {
    protected readonly invoices = invoices;
    protected readonly statusPalette = STATUS_PALETTE;
}
