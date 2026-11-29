"use client";

import { USAGE } from "#/blocks/settings-02/data";
import { Card } from "#/ui/card";
import { Meter } from "#/ui/meter";

const count = new Intl.NumberFormat("en-US");

// The workspace's usage this period against the plan's limits: a meter for
// each, named by its label and saying how much is used of how much.
export function UsageCard() {
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Usage</Card.Title>
                <Card.Description>This billing period.</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-4">
                {USAGE.map((usage) => (
                    <Meter.Root
                        key={usage.label}
                        value={usage.used}
                        max={usage.limit}
                        format={{ style: "decimal" }}
                    >
                        <Meter.Label>{usage.label}</Meter.Label>
                        <Meter.Value>
                            {() =>
                                `${count.format(usage.used)} of ${count.format(usage.limit)} ${usage.unit}`
                            }
                        </Meter.Value>
                        <Meter.Track>
                            <Meter.Indicator />
                        </Meter.Track>
                    </Meter.Root>
                ))}
            </Card.Content>
        </Card.Root>
    );
}
