<script setup lang="ts">
import { CircleCheckIcon, DownloadIcon } from "@lucide/vue";
import { computed, ref } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { downloadInvoice, INVOICES, money } from "#/blocks/settings-02/data";
import { Card } from "#/ui/card";
import { Pagination } from "#/ui/pagination";
import { Spinner } from "#/ui/spinner";
import { Table } from "#/ui/table";
import { Toast, type ToastData } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// The invoices, newest first: the date, the number, the plan, the amount
// and whether it is paid, a page of them at a time under Pagination (its
// pages are buttons: the page is local state, not a URL). Download waits on
// `downloadInvoice` and ends in a toast. The table scrolls inside itself on
// a phone.
const PAGE_SIZE = 4;

const toasts = Toast.useToastManager<ToastData>();
const pending = ref<string>();
const page = ref(1);
const pages = Math.ceil(INVOICES.length / PAGE_SIZE);
const first = computed(() => (page.value - 1) * PAGE_SIZE);
const shown = computed(() => INVOICES.slice(first.value, first.value + PAGE_SIZE));
const numbers = Array.from({ length: pages }, (_, index) => index + 1);

async function download(id: string) {
    pending.value = id;
    await downloadInvoice(id);
    pending.value = undefined;
    toasts.add({
        title: "Invoice downloaded",
        description: `${id}.pdf is in your downloads.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}

// The pages, Previous and Next as buttons (`as`): the table's page is
// local state. At either end the arrow is `aria-disabled` rather than
// disabled, so the focus stays on it when it reaches the end.
const go = (to: number) => {
    if (to >= 1 && to <= pages) page.value = to;
};
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">Invoices</Card.Title>
            <Card.Description>Sent to the billing email every month.</Card.Description>
        </Card.Header>
        <Card.Content>
            <Table.Root>
                <Table.Header>
                    <Table.Row>
                        <Table.Head>Date</Table.Head>
                        <Table.Head>Invoice</Table.Head>
                        <Table.Head>Plan</Table.Head>
                        <Table.Head class="text-end">Amount</Table.Head>
                        <Table.Head>Status</Table.Head>
                        <Table.Head>
                            <span class="sr-only">Download</span>
                        </Table.Head>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row v-for="invoice in shown" :key="invoice.id">
                        <Table.Cell class="whitespace-nowrap">{{ invoice.date }}</Table.Cell>
                        <Table.Cell class="whitespace-nowrap font-medium">{{ invoice.id }}</Table.Cell>
                        <Table.Cell class="text-palette-accent/85">{{ invoice.plan }}</Table.Cell>
                        <Table.Cell class="text-end tabular-nums">{{ money(invoice.amount) }}</Table.Cell>
                        <Table.Cell>
                            <Badge variant="outline" :class="invoice.status === 'Paid' ? 'palette-green' : 'palette-orange'">{{
                                invoice.status
                            }}</Badge>
                        </Table.Cell>
                        <Table.Cell class="text-end">
                            <Tooltip.Root>
                                <Tooltip.Trigger
                                    :as="Clickable.Button"
                                    variant="icon"
                                    shape="square"
                                    size="sm"
                                    :aria-label="`Download ${invoice.id}`"
                                    :disabled="pending === invoice.id"
                                    @click="download(invoice.id)"
                                >
                                    <Spinner v-if="pending === invoice.id" aria-hidden />
                                    <DownloadIcon v-else />
                                </Tooltip.Trigger>
                                <Tooltip.Content>Download</Tooltip.Content>
                            </Tooltip.Root>
                        </Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>
        </Card.Content>
        <Card.Footer class="flex-wrap justify-between gap-x-4 gap-y-2">
            <span class="text-sm text-palette-accent/85"
                >{{ first + 1 }}–{{ first + shown.length }} of {{ INVOICES.length }} invoices</span
            >
            <Pagination.Root aria-label="Invoice pages">
                <Pagination.Content>
                    <Pagination.Item>
                        <Pagination.Previous
                            as="button"
                            type="button"
                            :disabled="page === 1"
                            :aria-disabled="page === 1 || undefined"
                            @click="go(page - 1)"
                        >
                            <span class="sr-only @md:not-sr-only">Previous</span>
                        </Pagination.Previous>
                    </Pagination.Item>
                    <Pagination.Item v-for="number in numbers" :key="number">
                        <Pagination.Link
                            as="button"
                            type="button"
                            :active="number === page"
                            :aria-label="`Page ${number}`"
                            @click="go(number)"
                            >{{ number }}</Pagination.Link
                        >
                    </Pagination.Item>
                    <Pagination.Item>
                        <Pagination.Next
                            as="button"
                            type="button"
                            :disabled="page === pages"
                            :aria-disabled="page === pages || undefined"
                            @click="go(page + 1)"
                        >
                            <span class="sr-only @md:not-sr-only">Next</span>
                        </Pagination.Next>
                    </Pagination.Item>
                </Pagination.Content>
            </Pagination.Root>
        </Card.Footer>
    </Card.Root>
</template>
