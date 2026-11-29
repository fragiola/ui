"use client";

import { useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { ACTIVITY } from "#/blocks/dashboard-02/data";
import { Avatar } from "#/ui/avatar";
import { Card } from "#/ui/card";

// What the team did lately, newest first: the latest four, and the rest
// behind "Show all" (the button says how many more there are, and toggles
// back).
const FIRST = 4;

export function ActivityFeed() {
    const [all, setAll] = useState(false);
    const shown = all ? ACTIVITY : ACTIVITY.slice(0, FIRST);
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Activity</Card.Title>
                <Card.Description>
                    Deploys, alerts and changes.
                </Card.Description>
            </Card.Header>
            <Card.Content>
                <ol className="flex flex-col gap-4">
                    {shown.map((event) => (
                        <li key={event.id} className="flex items-start gap-3">
                            <Avatar.Root className="size-8">
                                <Avatar.Fallback>
                                    {event.initials}
                                </Avatar.Fallback>
                            </Avatar.Root>
                            <p className="flex min-w-0 flex-col gap-0.5">
                                <span>
                                    <span className="font-medium">
                                        {event.who}
                                    </span>{" "}
                                    <span className="text-palette-accent/85">
                                        {event.what}
                                    </span>
                                </span>
                                <span className="text-xs text-palette-accent/85">
                                    {event.when}
                                </span>
                            </p>
                        </li>
                    ))}
                </ol>
            </Card.Content>
            <Card.Footer>
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    aria-expanded={all}
                    onClick={() => setAll((value) => !value)}
                >
                    {all
                        ? "Show less"
                        : `Show all (${ACTIVITY.length - FIRST} more)`}
                </Clickable.Button>
            </Card.Footer>
        </Card.Root>
    );
}
