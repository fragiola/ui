<script lang="ts">
import type { Scalar } from "@fragiola/pivot-table-vue";
import type { Order } from "#/blocks/data-04/data";

export type Drilled = {
    /** the field values that select the cell's orders */
    filter: Readonly<Record<string, Scalar>>;
    /** what the cell shows: "Sum of Revenue: $12,340" */
    value: string;
    orders: readonly Order[];
};
</script>

<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "#/atoms/badge";
import { fieldLabel, keyLabel, money } from "#/blocks/data-04/data";
import { Drawer } from "#/ui/drawer";
import { Table } from "#/ui/table";

type Side = "left" | "right";

// A cell's orders, in a drawer from the inline end (the side the reading
// direction ends on, `side`): the field values that select them as badges,
// what the cell sums up, then every order with its product, channel, units
// and revenue. It opens from code, from a cell of the table (`v-model:open`);
// closing it gives the focus back to that cell.
const props = defineProps<{
    drilled: Drilled | null;
    open: boolean;
    side: Side;
}>();

const emit = defineEmits<{ "update:open": [open: boolean] }>();

const filter = computed(() => Object.entries(props.drilled?.filter ?? {}));
const units = computed(() => props.drilled?.orders.reduce((sum, order) => sum + order.units, 0));
</script>

<template>
    <Drawer.Root
        :swipe-direction="props.side"
        :open="props.open"
        @update:open="(open: boolean) => emit('update:open', open)"
    >
        <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Viewport :side="props.side">
                <Drawer.Popup :side="props.side" class="w-[26rem] max-w-full">
                    <Drawer.Content class="h-full min-h-0">
                        <Drawer.Header>
                            <Drawer.Title>{{ props.drilled?.orders.length ?? 0 }} orders</Drawer.Title>
                            <Drawer.Description>{{ props.drilled?.value }}{{
                                units === undefined ? "" : `, ${units.toLocaleString("en-US")} units`
                            }}</Drawer.Description>
                            <ul v-if="filter.length > 0" aria-label="Selected by" class="flex flex-wrap gap-1.5 pt-1">
                                <li v-for="[field, value] in filter" :key="field">
                                    <Badge variant="outline">{{ fieldLabel(field) }}: {{ keyLabel(value) }}</Badge>
                                </li>
                            </ul>
                        </Drawer.Header>
                        <Drawer.Body class="min-h-0 flex-1 pb-6">
                            <Table.Root>
                                <Table.Header>
                                    <Table.Row>
                                        <Table.Head>Order</Table.Head>
                                        <Table.Head>Channel</Table.Head>
                                        <Table.Head class="text-end">Units</Table.Head>
                                        <Table.Head class="text-end">Revenue</Table.Head>
                                    </Table.Row>
                                </Table.Header>
                                <Table.Body>
                                    <Table.Row v-for="order in props.drilled?.orders" :key="order.id">
                                        <Table.Cell>
                                            <div class="font-medium whitespace-nowrap">{{ order.id }}</div>
                                            <div class="text-xs whitespace-nowrap text-palette-accent/85">{{ order.product }} · {{ order.quarter }}</div>
                                        </Table.Cell>
                                        <Table.Cell class="text-palette-accent/85">{{ order.channel }}</Table.Cell>
                                        <Table.Cell class="text-end tabular-nums">{{ order.units }}</Table.Cell>
                                        <Table.Cell class="text-end tabular-nums">{{ money(order.revenue) }}</Table.Cell>
                                    </Table.Row>
                                </Table.Body>
                            </Table.Root>
                        </Drawer.Body>
                    </Drawer.Content>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    </Drawer.Root>
</template>
