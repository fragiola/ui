"use client";

import type {
    GanttDocumentInput,
    GanttTask,
    RenderedProps,
    ScaleCell,
    ScaleRow,
} from "@fragiola/gantt-react";
import { drag } from "@fragiola/gantt-react/drag";
import { scheduling } from "@fragiola/gantt-react/scheduling";
import { workingTime } from "@fragiola/gantt-react/working-time";
import { Gantt } from "#/components/ui/gantt";

// Working time and auto-scheduling: workingTime() reads the document's
// working weekdays and its holidays (Christmas and New Year's Day), so a
// duration counts working days and a move keeps them — a five-day task
// moved over a weekend still takes five working days. Non-working days
// carry `data-non-working`, which the scale stripes. scheduling() keeps
// every task as early as its links allow: drag Build later, and Test and
// the release follow.

const FEATURES = [workingTime(), scheduling(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "spec",
            type: "task",
            start: "2026-12-14",
            end: "2026-12-17",
            data: { name: "Spec" },
        },
        {
            id: "build",
            type: "task",
            start: "2026-12-17",
            end: "2026-12-24",
            data: { name: "Build" },
        },
        {
            id: "test",
            type: "task",
            start: "2026-12-28",
            end: "2026-12-31",
            data: { name: "Test" },
        },
        {
            id: "release",
            type: "milestone",
            start: "2027-01-04",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "spec-build",
            fromTaskId: "spec",
            toTaskId: "build",
            type: "finish-to-start",
        },
        {
            id: "build-test",
            fromTaskId: "build",
            toTaskId: "test",
            type: "finish-to-start",
        },
        {
            id: "test-release",
            fromTaskId: "test",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-12-13", end: "2027-01-17" },
        cellWidth: 32,
        workingTime: {
            weekdays: [1, 2, 3, 4, 5],
            exceptions: [
                { date: "2026-12-25", working: false },
                { date: "2027-01-01", working: false },
            ],
        },
    },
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
                <Gantt.Bar>
                    {task.type === "task" && (
                        <>
                            <Gantt.ResizeHandle edge="start" />
                            <Gantt.ResizeHandle edge="end" />
                        </>
                    )}
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttWorkingTime() {
    return (
        <Gantt.Root
            defaultDocument={PLAN}
            features={FEATURES}
            aria-label="Release over the holidays"
            className="h-60"
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
            <Gantt.DragPreview />
        </Gantt.Root>
    );
}
