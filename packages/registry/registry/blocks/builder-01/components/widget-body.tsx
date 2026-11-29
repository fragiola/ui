"use client";

import { useId } from "react";
import { Badge } from "#/atoms/badge";
import {
    METRICS,
    NOTE,
    TASKS,
    WEEK,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";

// What a widget shows, by its kind. `index` is the widget's number among
// its kind (`metric-2` is the second metric), so two metrics show two
// numbers. Each body fills its card's content and scrolls inside it when
// the card is resized smaller than it.
export function WidgetBody({
    kind,
    index,
}: {
    kind: WidgetKind;
    index: number;
}) {
    if (kind === "metric") return <Metric index={index} />;
    if (kind === "chart") return <WeekChart />;
    if (kind === "tasks") return <Tasks />;
    return <p className="text-sm text-palette-accent/85">{NOTE}</p>;
}

function Metric({ index }: { index: number }) {
    const metric = METRICS[(index - 1) % METRICS.length] ?? METRICS[0];
    if (!metric) return null;
    const down = metric.change.startsWith("−");
    return (
        <div className="flex flex-col gap-1">
            <span className="text-sm text-palette-accent/85">
                {metric.label}
            </span>
            <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums">
                    {metric.value}
                </span>
                <Badge className={down ? "palette-danger" : "palette-green"}>
                    {metric.change}
                </Badge>
            </div>
        </div>
    );
}

// The week as a line, with the days under it. The line is decoration: the
// numbers are in the list a screen reader reads instead.
function WeekChart() {
    const max = Math.max(...WEEK.map((d) => d.value));
    const step = 100 / (WEEK.length - 1);
    const points = WEEK.map(
        (d, i) => `${i * step},${40 - (d.value / max) * 36}`,
    ).join(" ");
    return (
        <figure className="flex size-full min-h-16 flex-col gap-2">
            <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="min-h-12 w-full flex-1 fill-none stroke-palette-ring stroke-2"
            >
                <polyline vectorEffect="non-scaling-stroke" points={points} />
            </svg>
            <figcaption className="sr-only">
                Revenue this week, in thousands:{" "}
                {WEEK.map((d) => `${d.day} ${d.value}`).join(", ")}.
            </figcaption>
            <div
                aria-hidden="true"
                className="flex justify-between text-xs text-palette-accent/85"
            >
                {WEEK.map((d) => (
                    <span key={d.day}>{d.day}</span>
                ))}
            </div>
        </figure>
    );
}

function Tasks() {
    const id = useId();
    return (
        <ul className="flex flex-col gap-2">
            {TASKS.map((task, i) => (
                <li key={task}>
                    <Field.ChoiceRoot>
                        <Checkbox.Root id={`${id}-${i}`}>
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                        <Field.Label htmlFor={`${id}-${i}`}>{task}</Field.Label>
                    </Field.ChoiceRoot>
                </li>
            ))}
        </ul>
    );
}
