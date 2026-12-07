import { Component, computed, input, model } from "@angular/core";
import type { Scalar } from "@fragiola/pivot-table-angular";
import { Badge } from "#/atoms/badge";
import { fieldLabel, keyLabel, money, type Order } from "#/blocks/data-04/data";
import { DRAWER } from "#/ui/drawer";
import { TABLE } from "#/ui/table";

export type Drilled = {
    /** the field values that select the cell's orders */
    filter: Readonly<Record<string, Scalar>>;
    /** what the cell shows: "Sum of Revenue: $12,340" */
    value: string;
    orders: readonly Order[];
};

type Side = "left" | "right";

// A cell's orders, in a drawer from the inline end (the side the reading
// direction ends on, `side`): the field values that select them as badges,
// what the cell sums up, then every order with its product, channel, units
// and revenue. It opens from code, from a cell of the table (`[(open)]`,
// React's `open` and `onOpenChange`); closing it gives the focus back to
// that cell. A component that renders the drawer (`contents`).
@Component({
    selector: "[fuiDrillDrawer]",
    imports: [Badge, DRAWER, TABLE],
    host: { class: "contents" },
    template: `
        <ng-container fuiDrawerRoot [swipeDirection]="side()" [open]="open()" (openChange)="open.set($event)">
            <ng-template fuiDrawerPortal>
                <div fuiDrawerBackdrop></div>
                <div fuiDrawerViewport [side]="side()">
                    <div fuiDrawerPopup [side]="side()" [class]="popup">
                        <div fuiDrawerContent [class]="content">
                            <div fuiDrawerHeader>
                                <h2 fuiDrawerTitle>{{ count() }} orders</h2>
                                <p fuiDrawerDescription>{{ description() }}</p>
                                @if (filter().length) {
                                    <ul aria-label="Selected by" [class]="badges">
                                        @for (entry of filter(); track entry.field) {
                                            <li>
                                                <span fuiBadge variant="outline">{{ entry.label }}</span>
                                            </li>
                                        }
                                    </ul>
                                }
                            </div>
                            <div fuiDrawerBody [class]="body">
                                <div fuiTableRoot>
                                    <thead fuiTableHeader>
                                        <tr fuiTableRow>
                                            <th fuiTableHead>Order</th>
                                            <th fuiTableHead>Channel</th>
                                            <th fuiTableHead [class]="end">Units</th>
                                            <th fuiTableHead [class]="end">Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody fuiTableBody>
                                        @for (order of drilled()?.orders ?? []; track order.id) {
                                            <tr fuiTableRow>
                                                <td fuiTableCell>
                                                    <div [class]="orderId">{{ order.id }}</div>
                                                    <div [class]="orderOf">{{ order.product }} · {{ order.quarter }}</div>
                                                </td>
                                                <td fuiTableCell [class]="muted">{{ order.channel }}</td>
                                                <td fuiTableCell [class]="amount">{{ order.units }}</td>
                                                <td fuiTableCell [class]="amount">{{ money(order.revenue) }}</td>
                                            </tr>
                                        }
                                    </tbody>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class DrillDrawer {
    readonly drilled = input.required<Drilled | null>();
    readonly side = input.required<Side>();
    /** Whether it is open (`[(open)]`). */
    readonly open = model(false);

    protected readonly popup = "w-[26rem] max-w-full";
    protected readonly content = "h-full min-h-0";
    protected readonly badges = "flex flex-wrap gap-1.5 pt-1";
    protected readonly body = "min-h-0 flex-1 pb-6";
    protected readonly end = "text-end";
    protected readonly orderId = "font-medium whitespace-nowrap";
    protected readonly orderOf =
        "text-xs whitespace-nowrap text-palette-accent/85";
    protected readonly muted = "text-palette-accent/85";
    protected readonly amount = "text-end tabular-nums";
    protected readonly money = money;

    /** The field values that select the orders, as their badges read. */
    protected readonly filter = computed(() =>
        Object.entries(this.drilled()?.filter ?? {}).map(([field, value]) => ({
            field,
            label: `${fieldLabel(field)}: ${keyLabel(value)}`,
        })),
    );
    protected readonly count = computed(
        () => this.drilled()?.orders.length ?? 0,
    );
    protected readonly description = computed(() => {
        const drilled = this.drilled();
        const units = drilled?.orders.reduce(
            (sum, order) => sum + order.units,
            0,
        );
        return `${drilled?.value ?? ""}${
            units === undefined
                ? ""
                : `, ${units.toLocaleString("en-US")} units`
        }`;
    });
}
