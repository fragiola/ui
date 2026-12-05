"use client";

import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
} from "@fragiola/gantt-react";
import { baselines } from "@fragiola/gantt-react/baselines";
import { drag } from "@fragiola/gantt-react/drag";
import { useState } from "react";
import { Clickable } from "#/components/atoms/clickable";
import { Gantt } from "#/components/ui/gantt";

// Baselines: baselines() keeps each task's planned span (`baseline`) and the
// Baseline part draws it as a `line` ghost under the bar, so the slip shows.
// Move a bar and the ghost stays where it was planned; "Set baseline" runs
// `project.set-baseline`, which takes today's plan as the new one.

const FEATURES = [baselines(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "survey",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-05",
            baseline: { start: "2026-12-01", end: "2026-12-04" },
            data: { name: "Site survey" },
        },
        {
            id: "permits",
            type: "task",
            start: "2026-12-05",
            end: "2026-12-12",
            baseline: { start: "2026-12-04", end: "2026-12-09" },
            data: { name: "Permits" },
        },
        {
            id: "foundation",
            type: "task",
            start: "2026-12-12",
            end: "2026-12-19",
            baseline: { start: "2026-12-09", end: "2026-12-16" },
            data: { name: "Foundation" },
        },
        {
            id: "frame",
            type: "task",
            start: "2026-12-19",
            end: "2026-12-24",
            baseline: { start: "2026-12-16", end: "2026-12-23" },
            data: { name: "Framing" },
        },
    ],
    links: [
        {
            id: "s-p",
            fromTaskId: "survey",
            toTaskId: "permits",
            type: "finish-to-start",
        },
        {
            id: "p-f",
            fromTaskId: "permits",
            toTaskId: "foundation",
            type: "finish-to-start",
        },
        {
            id: "f-f",
            fromTaskId: "foundation",
            toTaskId: "frame",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-30" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

function scaleCell(cell: ScaleCell) {
    return (
        <Gantt.ScaleCell cell={cell}>
            {cell.parts.map((part) => part.value).join("")}
        </Gantt.ScaleCell>
    );
}

function scaleRow(_row: ScaleRow, index: number) {
    return (
        <Gantt.ScaleRow
            index={index}
            render={(props: RenderedProps) => (
                <div {...props}>
                    {index === 0 ? (
                        <Gantt.ListHeader>Task</Gantt.ListHeader>
                    ) : (
                        <Gantt.ListSpacer />
                    )}
                    {props.children}
                </div>
            )}
        >
            {scaleCell}
        </Gantt.ScaleRow>
    );
}

function row(task: GanttTask) {
    return (
        <Gantt.Row>
            <Gantt.Cell>
                <Gantt.Toggle />
                <Gantt.TaskName>{nameOf(task)}</Gantt.TaskName>
            </Gantt.Cell>
            <Gantt.TimelineCell aria-label={nameOf(task)}>
                <Gantt.Baseline />
                <Gantt.Bar>
                    <Gantt.ResizeHandle edge="start" />
                    <Gantt.ResizeHandle edge="end" />
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttBaselines() {
    const [model] = useState(() =>
        createGanttModel(PLAN, { features: FEATURES }),
    );
    return (
        <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-palette-accent/85">
                    The ghost under each bar is its planned span.
                </p>
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    onClick={() => model.run("project.set-baseline", {})}
                >
                    Set baseline
                </Clickable.Button>
            </div>
            <Gantt.Root
                model={model}
                aria-label="Building works"
                className="h-56"
            >
                <Gantt.Scale>{scaleRow}</Gantt.Scale>
                <Gantt.Rows>{row}</Gantt.Rows>
                <Gantt.Links>{link}</Gantt.Links>
                <Gantt.DragPreview />
            </Gantt.Root>
        </div>
    );
}
