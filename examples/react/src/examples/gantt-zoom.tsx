"use client";

import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
} from "@fragiola/gantt-react";
import { DEFAULT_LEVELS, zoom } from "@fragiola/gantt-react/zoom";
import { useState } from "react";
import { Gantt } from "#/components/ui/gantt";

// Zoom levels: zoom() makes the scale rows and the cell width model state,
// chosen by level — years over months, months over weeks (where it opens), months over days
// — and steps the cell width between each level's bounds. The ZoomControl
// (the registry's Button Group) runs `zoom.out` and `zoom.in` and turns off
// at either end; Ctrl or Cmd and the wheel over the chart zoom at the
// pointer. The model is made here, so the toolbar above the chart reads it.

const FEATURES = [zoom({ levels: DEFAULT_LEVELS, level: 1 })] as const;

const task = (id: string, name: string, start: string, end: string) => ({
    id,
    type: "task" as const,
    start,
    end,
    data: { name },
});

const ROADMAP: GanttDocumentInput = {
    version: 1,
    tasks: [
        task("research", "Research", "2026-12-01", "2027-01-15"),
        task("alpha", "Alpha", "2027-01-11", "2027-03-01"),
        task("beta", "Beta", "2027-02-22", "2027-04-26"),
        task("launch", "Launch campaign", "2027-04-12", "2027-05-31"),
        task("support", "Support", "2027-05-17", "2027-08-30"),
    ],
    links: [
        {
            id: "r-a",
            fromTaskId: "research",
            toTaskId: "alpha",
            type: "finish-to-start",
        },
        {
            id: "a-b",
            fromTaskId: "alpha",
            toTaskId: "beta",
            type: "finish-to-start",
        },
        {
            id: "b-l",
            fromTaskId: "beta",
            toTaskId: "launch",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-30", end: "2027-09-27" } },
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
                        <Gantt.ListHeader>Stage</Gantt.ListHeader>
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
                <Gantt.Bar />
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttZoom() {
    const [model] = useState(() =>
        createGanttModel(ROADMAP, { features: FEATURES }),
    );
    return (
        <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">2027 roadmap</p>
                <Gantt.ZoomControl model={model} />
            </div>
            <Gantt.Root
                model={model}
                aria-label="2027 roadmap"
                className="h-64"
            >
                <Gantt.Scale>{scaleRow}</Gantt.Scale>
                <Gantt.Rows>{row}</Gantt.Rows>
                <Gantt.Links>{link}</Gantt.Links>
            </Gantt.Root>
        </div>
    );
}
