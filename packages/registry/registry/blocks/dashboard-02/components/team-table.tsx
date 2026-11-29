"use client";

import { Badge } from "#/atoms/badge";
import { type Presence, TEAM } from "#/blocks/dashboard-02/data";
import { Avatar } from "#/ui/avatar";
import { Card } from "#/ui/card";
import { Table } from "#/ui/table";

// Who is on the team this week, whether they can be reached and how many
// tickets they hold. The table scrolls inside itself on a phone.

const PRESENCE: Record<Presence, string> = {
    "On call": "palette-blue",
    Available: "palette-green",
    Away: "palette-orange",
};

export function TeamTable() {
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
                        {TEAM.map((person) => (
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
        </Card.Root>
    );
}
