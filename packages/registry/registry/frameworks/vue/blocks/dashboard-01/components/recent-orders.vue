<script setup lang="ts">
import type { Column } from "@fragiola/data-grid-vue";
import { useLocalRows } from "@fragiola/data-grid-vue/local";
import { navigation } from "@fragiola/data-grid-vue/navigation";
import { sorting } from "@fragiola/data-grid-vue/sorting";
import { h, useId, type VNodeChild } from "vue";
import { Badge } from "#/atoms/badge";
import { money, ORDERS, type Order } from "#/blocks/dashboard-01/data";
import { Card } from "#/ui/card";
import { DataGrid } from "#/ui/data-grid";

// The latest orders in a Data Grid: click a header to sort by it (Ctrl or
// ⌘ adds a column), Tab in and move with the arrows. The rows are sorted in
// memory by the package's `useLocalRows`. The grid is its own scroll
// container both ways, so on a phone its columns scroll inside it and the
// page never does.

const STATUS_PALETTE: Record<Order["status"], string> = {
    Paid: "palette-green",
    Pending: "palette-orange",
    Refunded: "palette-danger",
};

const columns: Column<Order, VNodeChild>[] = [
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
        renderCell: ({ row }) =>
            h(
                Badge,
                { variant: "outline", class: STATUS_PALETTE[row.status] },
                () => row.status,
            ),
    },
    { key: "date", name: "Date", width: 100, sortable: true },
    {
        key: "total",
        name: "Total",
        width: 110,
        sortable: true,
        renderCell: ({ row }) =>
            h("span", { class: "tabular-nums" }, money.format(row.total)),
    },
];

// Made once: a grid installs its features when it mounts.
const features = [navigation(), sorting()];

const titleId = useId();
const local = useLocalRows(ORDERS, columns, {
    features,
    defaultSortColumns: [{ columnKey: "id", direction: "descending" }],
});
</script>

<template>
    <Card.Root class="min-w-0">
        <Card.Header>
            <Card.Title :id="titleId" as="h2">Recent orders</Card.Title>
            <Card.Description>The last {{ ORDERS.length }} orders across every channel.</Card.Description>
        </Card.Header>
        <Card.Content>
            <DataGrid.Template.Simple
                :features="features"
                v-bind="local.props"
                :columns="columns"
                :row-key="(order: Order) => order.id"
                :aria-labelledby="titleId"
                class="h-80"
            />
        </Card.Content>
    </Card.Root>
</template>
