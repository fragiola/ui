"use client";

import { UsersIcon } from "lucide-react";
import { useId } from "react";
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
export function SegmentResults({
    customers,
    page,
    onPageChange,
    className,
}: {
    customers: readonly Customer[];
    page: number;
    onPageChange: (page: number) => void;
    className?: string;
}) {
    const titleId = useId();
    const pages = Math.max(1, Math.ceil(customers.length / PER_PAGE));
    const current = Math.min(page, pages);
    const from = (current - 1) * PER_PAGE;
    const shown = customers.slice(from, from + PER_PAGE);
    const go = (to: number) => {
        if (to >= 1 && to <= pages) onPageChange(to);
    };
    return (
        <Card.Root
            role="region"
            aria-labelledby={titleId}
            className={cn("@container/results min-w-0", className)}
        >
            <Card.Header className="px-4 @lg:px-6">
                <Card.Title id={titleId} as="h2">
                    Matching customers
                </Card.Title>
                <Card.Description>
                    {customers.length === 0
                        ? "No customers yet."
                        : `Showing ${from + 1}–${from + shown.length} of ${customers.length}`}
                </Card.Description>
            </Card.Header>
            <Card.Content className="px-4 @lg:px-6 flex flex-col gap-4">
                {customers.length === 0 ? (
                    <Empty.Root>
                        <Empty.Header>
                            <Empty.Icon>
                                <UsersIcon />
                            </Empty.Icon>
                            <Empty.Title>No customers match</Empty.Title>
                            <Empty.Description>
                                Loosen a condition or remove one.
                            </Empty.Description>
                        </Empty.Header>
                    </Empty.Root>
                ) : (
                    <Table.Root>
                        <Table.Header>
                            <Table.Row>
                                <Table.Head>Customer</Table.Head>
                                <Table.Head>Plan</Table.Head>
                                <Table.Head className="hidden @xl/results:table-cell">
                                    Country
                                </Table.Head>
                                <Table.Head className="hidden text-end @2xl/results:table-cell">
                                    Orders
                                </Table.Head>
                                <Table.Head className="hidden text-end @sm/results:table-cell">
                                    Spent
                                </Table.Head>
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {shown.map((customer) => (
                                <Table.Row key={customer.id}>
                                    <Table.Cell>
                                        <div className="font-medium">
                                            {customer.name}
                                        </div>
                                        <div className="text-xs break-all text-palette-accent/85">
                                            {customer.email}
                                        </div>
                                    </Table.Cell>
                                    <Table.Cell>
                                        <Badge
                                            variant="outline"
                                            className={
                                                PLAN_PALETTE[customer.plan]
                                            }
                                        >
                                            {customer.plan}
                                        </Badge>
                                    </Table.Cell>
                                    <Table.Cell className="hidden whitespace-nowrap text-palette-accent/85 @xl/results:table-cell">
                                        {customer.country}
                                    </Table.Cell>
                                    <Table.Cell
                                        className="hidden text-end tabular-nums @2xl/results:table-cell"
                                        title={
                                            customer.orders
                                                ? `Last order ${day(customer.lastOrder)}`
                                                : undefined
                                        }
                                    >
                                        {customer.orders}
                                    </Table.Cell>
                                    <Table.Cell className="hidden text-end tabular-nums @sm/results:table-cell">
                                        {money(customer.spent)}
                                    </Table.Cell>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table.Root>
                )}
                {pages > 1 && (
                    <Pagination.Root aria-label="Result pages">
                        <Pagination.Content>
                            <Pagination.Item>
                                <Pagination.Previous
                                    render={<button type="button" />}
                                    disabled={current === 1}
                                    aria-disabled={current === 1 || undefined}
                                    onClick={() => go(current - 1)}
                                >
                                    <span className="sr-only @md/results:not-sr-only">
                                        Previous
                                    </span>
                                </Pagination.Previous>
                            </Pagination.Item>
                            {pageLinks(current, pages).map((to, index) =>
                                to === null ? (
                                    <Pagination.Item
                                        // biome-ignore lint/suspicious/noArrayIndexKey: a gap has no id but its place
                                        key={`gap-${index}`}
                                    >
                                        <Pagination.Ellipsis />
                                    </Pagination.Item>
                                ) : (
                                    <Pagination.Item key={to}>
                                        <Pagination.Link
                                            render={<button type="button" />}
                                            active={to === current}
                                            aria-label={`Page ${to}`}
                                            onClick={() => go(to)}
                                        >
                                            {to}
                                        </Pagination.Link>
                                    </Pagination.Item>
                                ),
                            )}
                            <Pagination.Item>
                                <Pagination.Next
                                    render={<button type="button" />}
                                    disabled={current === pages}
                                    aria-disabled={
                                        current === pages || undefined
                                    }
                                    onClick={() => go(current + 1)}
                                >
                                    <span className="sr-only @md/results:not-sr-only">
                                        Next
                                    </span>
                                </Pagination.Next>
                            </Pagination.Item>
                        </Pagination.Content>
                    </Pagination.Root>
                )}
            </Card.Content>
        </Card.Root>
    );
}

/** The pages a strip shows: the first, the last, the current one and its neighbours; `null` for a gap. */
function pageLinks(current: number, pages: number): (number | null)[] {
    const shown = [1, current - 1, current, current + 1, pages]
        .filter((page) => page >= 1 && page <= pages)
        .filter((page, index, all) => all.indexOf(page) === index)
        .sort((a, b) => a - b);
    return shown.flatMap((page, index) => {
        const before = shown[index - 1];
        return before !== undefined && page - before > 1
            ? [null, page]
            : [page];
    });
}
