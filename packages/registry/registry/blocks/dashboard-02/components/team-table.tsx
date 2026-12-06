"use client";

import { useState } from "react";
import { Badge } from "#/atoms/badge";
import { type Presence, TEAM } from "#/blocks/dashboard-02/data";
import { Avatar } from "#/ui/avatar";
import { Card } from "#/ui/card";
import { Pagination } from "#/ui/pagination";
import { Table } from "#/ui/table";

// Who is on the team this week, whether they can be reached and how many
// tickets they hold, a page of them at a time under Pagination (its pages
// are buttons: the page is local state, not a URL). The table scrolls
// inside itself on a phone.
const PAGE_SIZE = 5;

const PRESENCE: Record<Presence, string> = {
    "On call": "palette-blue",
    Available: "palette-green",
    Away: "palette-orange",
};

export function TeamTable() {
    const [page, setPage] = useState(1);
    const pages = Math.ceil(TEAM.length / PAGE_SIZE);
    const first = (page - 1) * PAGE_SIZE;
    const shown = TEAM.slice(first, first + PAGE_SIZE);
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Team</Card.Title>
                <Card.Description>On rotation this week.</Card.Description>
            </Card.Header>
            <Card.Content>
                <Table.Root>
                    <Table.Header>
                        <Table.Row>
                            <Table.Head>Name</Table.Head>
                            <Table.Head>Role</Table.Head>
                            <Table.Head>Status</Table.Head>
                            <Table.Head className="text-end">
                                Tickets
                            </Table.Head>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {shown.map((person) => (
                            <Table.Row key={person.name}>
                                <Table.Cell>
                                    <span className="flex items-center gap-2 whitespace-nowrap font-medium">
                                        <Avatar.Root className="size-6">
                                            <Avatar.Fallback className="text-xs">
                                                {person.initials}
                                            </Avatar.Fallback>
                                        </Avatar.Root>
                                        {person.name}
                                    </span>
                                </Table.Cell>
                                <Table.Cell className="whitespace-nowrap text-palette-accent/85">
                                    {person.role}
                                </Table.Cell>
                                <Table.Cell>
                                    <Badge
                                        variant="outline"
                                        className={`${PRESENCE[person.presence]} whitespace-nowrap`}
                                    >
                                        {person.presence}
                                    </Badge>
                                </Table.Cell>
                                <Table.Cell className="text-end tabular-nums">
                                    {person.tickets}
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            </Card.Content>
            <Card.Footer className="flex-wrap justify-between gap-x-4 gap-y-2">
                <span className="text-sm text-palette-accent/85">
                    {first + 1}–{first + shown.length} of {TEAM.length} people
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
        <Pagination.Root aria-label="Team pages">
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
