"use client";

import { CircleCheckIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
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

export function InvoicesTable() {
    const toasts = Toast.useToastManager<ToastData>();
    const [pending, setPending] = useState<string>();
    const [page, setPage] = useState(1);
    const pages = Math.ceil(INVOICES.length / PAGE_SIZE);
    const first = (page - 1) * PAGE_SIZE;
    const shown = INVOICES.slice(first, first + PAGE_SIZE);

    async function download(id: string) {
        setPending(id);
        await downloadInvoice(id);
        setPending(undefined);
        toasts.add({
            title: "Invoice downloaded",
            description: `${id}.pdf is in your downloads.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Invoices</Card.Title>
                <Card.Description>
                    Sent to the billing email every month.
                </Card.Description>
            </Card.Header>
            <Card.Content>
                <Table.Root>
                    <Table.Header>
                        <Table.Row>
                            <Table.Head>Date</Table.Head>
                            <Table.Head>Invoice</Table.Head>
                            <Table.Head>Plan</Table.Head>
                            <Table.Head className="text-end">Amount</Table.Head>
                            <Table.Head>Status</Table.Head>
                            <Table.Head>
                                <span className="sr-only">Download</span>
                            </Table.Head>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {shown.map((invoice) => (
                            <Table.Row key={invoice.id}>
                                <Table.Cell className="whitespace-nowrap">
                                    {invoice.date}
                                </Table.Cell>
                                <Table.Cell className="whitespace-nowrap font-medium">
                                    {invoice.id}
                                </Table.Cell>
                                <Table.Cell className="text-palette-accent/85">
                                    {invoice.plan}
                                </Table.Cell>
                                <Table.Cell className="text-end tabular-nums">
                                    {money(invoice.amount)}
                                </Table.Cell>
                                <Table.Cell>
                                    <Badge
                                        variant="outline"
                                        className={
                                            invoice.status === "Paid"
                                                ? "palette-green"
                                                : "palette-orange"
                                        }
                                    >
                                        {invoice.status}
                                    </Badge>
                                </Table.Cell>
                                <Table.Cell className="text-end">
                                    <Tooltip.Root>
                                        <Tooltip.Trigger
                                            render={
                                                <Clickable.Button
                                                    variant="icon"
                                                    shape="square"
                                                    size="sm"
                                                    aria-label={`Download ${invoice.id}`}
                                                    disabled={
                                                        pending === invoice.id
                                                    }
                                                    onClick={() =>
                                                        download(invoice.id)
                                                    }
                                                />
                                            }
                                        >
                                            {pending === invoice.id ? (
                                                <Spinner aria-hidden />
                                            ) : (
                                                <DownloadIcon />
                                            )}
                                        </Tooltip.Trigger>
                                        <Tooltip.Content>
                                            Download
                                        </Tooltip.Content>
                                    </Tooltip.Root>
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            </Card.Content>
            <Card.Footer className="flex-wrap justify-between gap-x-4 gap-y-2">
                <span className="text-sm text-palette-accent/85">
                    {first + 1}–{first + shown.length} of {INVOICES.length}{" "}
                    invoices
                </span>
                <Pager page={page} pages={pages} onPage={setPage} />
            </Card.Footer>
        </Card.Root>
    );
}

// The pages, Previous and Next as buttons (`render`): the table's page is
// local state. At either end the arrow is `aria-disabled` rather than
// disabled, so the focus stays on it when it reaches the end.
function Pager({
    page,
    pages,
    onPage,
}: {
    page: number;
    pages: number;
    onPage: (page: number) => void;
}) {
    const go = (to: number) => {
        if (to >= 1 && to <= pages) onPage(to);
    };
    return (
        <Pagination.Root aria-label="Invoice pages">
            <Pagination.Content>
                <Pagination.Item>
                    <Pagination.Previous
                        render={<button type="button" />}
                        disabled={page === 1}
                        aria-disabled={page === 1 || undefined}
                        onClick={() => go(page - 1)}
                    >
                        <span className="sr-only @md:not-sr-only">
                            Previous
                        </span>
                    </Pagination.Previous>
                </Pagination.Item>
                {Array.from({ length: pages }, (_, index) => index + 1).map(
                    (number) => (
                        <Pagination.Item key={number}>
                            <Pagination.Link
                                render={<button type="button" />}
                                active={number === page}
                                aria-label={`Page ${number}`}
                                onClick={() => go(number)}
                            >
                                {number}
                            </Pagination.Link>
                        </Pagination.Item>
                    ),
                )}
                <Pagination.Item>
                    <Pagination.Next
                        render={<button type="button" />}
                        disabled={page === pages}
                        aria-disabled={page === pages || undefined}
                        onClick={() => go(page + 1)}
                    >
                        <span className="sr-only @md:not-sr-only">Next</span>
                    </Pagination.Next>
                </Pagination.Item>
            </Pagination.Content>
        </Pagination.Root>
    );
}
