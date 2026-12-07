<script setup lang="ts">
import { UsersIcon } from "@lucide/vue";
import { computed, type HTMLAttributes, useId } from "vue";
import { Badge } from "#/atoms/badge";
import { type Customer, day, money, type Plan } from "#/blocks/data-03/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Empty } from "#/ui/empty";
import { Pagination } from "#/ui/pagination";
import { Table } from "#/ui/table";

const PER_PAGE = 8;

const PLAN_PALETTE: Record<Plan, string> = {
    Free: "palette-neutral",
    Starter: "palette-blue",
    Pro: "palette-purple",
    Enterprise: "palette-orange",
};

// The customers the segment selects, a page at a time: the name and email,
// the plan, the country, the orders and what they spent. The columns past
// the name and the plan show as the card grows. The pages are
// buttons over local state (no router): a press shows that page.
const props = defineProps<{
    customers: readonly Customer[];
    page: number;
    class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ "page-change": [page: number] }>();

const titleId = useId();
const pages = computed(() => Math.max(1, Math.ceil(props.customers.length / PER_PAGE)));
const current = computed(() => Math.min(props.page, pages.value));
const from = computed(() => (current.value - 1) * PER_PAGE);
const shown = computed(() => props.customers.slice(from.value, from.value + PER_PAGE));
const go = (to: number) => {
    if (to >= 1 && to <= pages.value) emit("page-change", to);
};

/** The pages a strip shows: the first, the last, the current one and its neighbours; `null` for a gap. */
function pageLinks(current: number, pages: number): (number | null)[] {
    const shown = [1, current - 1, current, current + 1, pages]
        .filter((page) => page >= 1 && page <= pages)
        .filter((page, index, all) => all.indexOf(page) === index)
        .sort((a, b) => a - b);
    return shown.flatMap((page, index) => {
        const before = shown[index - 1];
        return before !== undefined && page - before > 1 ? [null, page] : [page];
    });
}

const links = computed(() => pageLinks(current.value, pages.value));
</script>

<template>
    <Card.Root role="region" :aria-labelledby="titleId" :class="cn('@container/results min-w-0', props.class)">
        <Card.Header class="px-4 @lg:px-6">
            <Card.Title :id="titleId" as="h2">Matching customers</Card.Title>
            <Card.Description>{{
                props.customers.length === 0
                    ? "No customers yet."
                    : `Showing ${from + 1}–${from + shown.length} of ${props.customers.length}`
            }}</Card.Description>
        </Card.Header>
        <Card.Content class="px-4 @lg:px-6 flex flex-col gap-4">
            <Empty.Root v-if="props.customers.length === 0">
                <Empty.Header>
                    <Empty.Icon>
                        <UsersIcon />
                    </Empty.Icon>
                    <Empty.Title>No customers match</Empty.Title>
                    <Empty.Description>Loosen a condition or remove one.</Empty.Description>
                </Empty.Header>
            </Empty.Root>
            <Table.Root v-else>
                <Table.Header>
                    <Table.Row>
                        <Table.Head>Customer</Table.Head>
                        <Table.Head>Plan</Table.Head>
                        <Table.Head class="hidden @xl/results:table-cell">Country</Table.Head>
                        <Table.Head class="hidden text-end @2xl/results:table-cell">Orders</Table.Head>
                        <Table.Head class="hidden text-end @sm/results:table-cell">Spent</Table.Head>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row v-for="customer in shown" :key="customer.id">
                        <Table.Cell>
                            <div class="font-medium">{{ customer.name }}</div>
                            <div class="text-xs break-all text-palette-accent/85">{{ customer.email }}</div>
                        </Table.Cell>
                        <Table.Cell>
                            <Badge variant="outline" :class="PLAN_PALETTE[customer.plan]">{{ customer.plan }}</Badge>
                        </Table.Cell>
                        <Table.Cell class="hidden whitespace-nowrap text-palette-accent/85 @xl/results:table-cell">{{
                            customer.country
                        }}</Table.Cell>
                        <Table.Cell
                            class="hidden text-end tabular-nums @2xl/results:table-cell"
                            :title="customer.orders ? `Last order ${day(customer.lastOrder)}` : undefined"
                            >{{ customer.orders }}</Table.Cell
                        >
                        <Table.Cell class="hidden text-end tabular-nums @sm/results:table-cell">{{
                            money(customer.spent)
                        }}</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>
            <Pagination.Root v-if="pages > 1" aria-label="Result pages">
                <Pagination.Content>
                    <Pagination.Item>
                        <Pagination.Previous
                            as="button"
                            type="button"
                            :disabled="current === 1"
                            :aria-disabled="current === 1 || undefined"
                            @click="go(current - 1)"
                        >
                            <span class="sr-only @md/results:not-sr-only">Previous</span>
                        </Pagination.Previous>
                    </Pagination.Item>
                    <template v-for="(to, index) in links" :key="to === null ? `gap-${index}` : to">
                        <Pagination.Item v-if="to === null">
                            <Pagination.Ellipsis />
                        </Pagination.Item>
                        <Pagination.Item v-else>
                            <Pagination.Link
                                as="button"
                                type="button"
                                :active="to === current"
                                :aria-label="`Page ${to}`"
                                @click="go(to)"
                                >{{ to }}</Pagination.Link
                            >
                        </Pagination.Item>
                    </template>
                    <Pagination.Item>
                        <Pagination.Next
                            as="button"
                            type="button"
                            :disabled="current === pages"
                            :aria-disabled="current === pages || undefined"
                            @click="go(current + 1)"
                        >
                            <span class="sr-only @md/results:not-sr-only">Next</span>
                        </Pagination.Next>
                    </Pagination.Item>
                </Pagination.Content>
            </Pagination.Root>
        </Card.Content>
    </Card.Root>
</template>
