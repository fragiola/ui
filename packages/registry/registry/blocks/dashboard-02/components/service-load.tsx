"use client";

import { GOALS, LOAD } from "#/blocks/dashboard-02/data";
import { Card } from "#/ui/card";
import { Meter } from "#/ui/meter";
import { Progress } from "#/ui/progress";

// The load on the services, as meters (a measure within a range, not a
// task), and the sprint's goals, as progress bars (work done out of the
// work to do). Each one is named by its label and says its value.
export function ServiceLoad() {
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Service load</Card.Title>
                <Card.Description>Across every region, now.</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-4">
                {LOAD.map((meter) => (
                    <Meter.Root key={meter.label} value={meter.value}>
                        <Meter.Label>{meter.label}</Meter.Label>
                        <Meter.Value />
                        <Meter.Track>
                            <Meter.Indicator />
                        </Meter.Track>
                    </Meter.Root>
                ))}
            </Card.Content>
        </Card.Root>
    );
}

export function SprintGoals() {
    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Sprint goals</Card.Title>
                <Card.Description>Sprint 24 ends on Friday.</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-4">
                {GOALS.map((goal) => (
                    <Progress.Root
                        key={goal.label}
                        value={goal.done}
                        max={goal.total}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <Progress.Label>{goal.label}</Progress.Label>
                            <span className="text-sm tabular-nums text-palette-accent/85">
                                {goal.done} of {goal.total}
                            </span>
                        </div>
                        <Progress.Track>
                            <Progress.Indicator />
                        </Progress.Track>
                    </Progress.Root>
                ))}
            </Card.Content>
        </Card.Root>
    );
}
