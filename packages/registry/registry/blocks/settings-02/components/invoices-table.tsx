"use client";

import { CircleCheckIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { downloadInvoice, INVOICES, money } from "#/blocks/settings-02/data";
import { Card } from "#/ui/card";
import { Spinner } from "#/ui/spinner";
import { Table } from "#/ui/table";
import { Toast, type ToastData } from "#/ui/toast";

// The invoices, newest first: the date, the number, the plan, the amount
// and whether it is paid. Download waits on `downloadInvoice` and ends in a
// toast. The table scrolls inside itself on a phone.
export function InvoicesTable() {
    const toasts = Toast.useToastManager<ToastData>();
    const [pending, setPending] = useState<string>();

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
                        {INVOICES.map((invoice) => (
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
                                    <Clickable.Button
                                        variant="icon"
                                        shape="square"
                                        size="sm"
                                        aria-label={`Download ${invoice.id}`}
                                        disabled={pending === invoice.id}
                                        onClick={() => download(invoice.id)}
                                    >
                                        {pending === invoice.id ? (
                                            <Spinner aria-hidden />
                                        ) : (
                                            <DownloadIcon />
                                        )}
                                    </Clickable.Button>
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            </Card.Content>
        </Card.Root>
    );
}
