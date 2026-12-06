"use client";

import type { Scalar } from "@fragiola/pivot-table-react";
import { Badge } from "#/atoms/badge";
import { fieldLabel, keyLabel, money, type Order } from "#/blocks/data-04/data";
import { Drawer } from "#/ui/drawer";
import { Table } from "#/ui/table";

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
// and revenue. It opens from code, from a cell of the table; closing it
// gives the focus back to that cell.
export function DrillDrawer({
    drilled,
    open,
    side,
    onOpenChange,
}: {
    drilled: Drilled | null;
    open: boolean;
    side: Side;
    onOpenChange: (open: boolean) => void;
}) {
    const filter = Object.entries(drilled?.filter ?? {});
    const units = drilled?.orders.reduce((sum, order) => sum + order.units, 0);
    return (
        <Drawer.Root
            swipeDirection={side}
            open={open}
            onOpenChange={onOpenChange}
        >
            <Drawer.Portal>
                <Drawer.Backdrop />
                <Drawer.Viewport side={side}>
                    <Drawer.Popup side={side} className="w-[26rem] max-w-full">
                        <Drawer.Content className="h-full min-h-0">
                            <Drawer.Header>
                                <Drawer.Title>
                                    {drilled?.orders.length ?? 0} orders
                                </Drawer.Title>
                                <Drawer.Description>
                                    {drilled?.value}
                                    {units === undefined
                                        ? ""
                                        : `, ${units.toLocaleString("en-US")} units`}
                                </Drawer.Description>
                                {filter.length > 0 && (
                                    <ul
                                        aria-label="Selected by"
                                        className="flex flex-wrap gap-1.5 pt-1"
                                    >
                                        {filter.map(([field, value]) => (
                                            <li key={field}>
                                                <Badge variant="outline">
                                                    {fieldLabel(field)}:{" "}
                                                    {keyLabel(value)}
                                                </Badge>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Drawer.Header>
                            <Drawer.Body className="min-h-0 flex-1 pb-6">
                                <Table.Root>
                                    <Table.Header>
                                        <Table.Row>
                                            <Table.Head>Order</Table.Head>
                                            <Table.Head>Channel</Table.Head>
                                            <Table.Head className="text-end">
                                                Units
                                            </Table.Head>
                                            <Table.Head className="text-end">
                                                Revenue
                                            </Table.Head>
                                        </Table.Row>
                                    </Table.Header>
                                    <Table.Body>
                                        {drilled?.orders.map((order) => (
                                            <Table.Row key={order.id}>
                                                <Table.Cell>
                                                    <div className="font-medium whitespace-nowrap">
                                                        {order.id}
                                                    </div>
                                                    <div className="text-xs whitespace-nowrap text-palette-accent/85">
                                                        {order.product} ·{" "}
                                                        {order.quarter}
                                                    </div>
                                                </Table.Cell>
                                                <Table.Cell className="text-palette-accent/85">
                                                    {order.channel}
                                                </Table.Cell>
                                                <Table.Cell className="text-end tabular-nums">
                                                    {order.units}
                                                </Table.Cell>
                                                <Table.Cell className="text-end tabular-nums">
                                                    {money(order.revenue)}
                                                </Table.Cell>
                                            </Table.Row>
                                        ))}
                                    </Table.Body>
                                </Table.Root>
                            </Drawer.Body>
                        </Drawer.Content>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
