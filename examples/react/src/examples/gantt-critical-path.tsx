"use client";

import type {
    GanttDocumentInput,
    GanttTask,
    RenderedProps,
    ScaleCell,
    ScaleRow,
} from "@fragiola/gantt-react";
import { criticalPath } from "@fragiola/gantt-react/critical-path";
import { drag } from "@fragiola/gantt-react/drag";
import { scheduling } from "@fragiola/gantt-react/scheduling";
import { Gantt } from "#/components/ui/gantt";

// The critical path: criticalPath() (with scheduling()) finds the tasks
// whose delay delays the release. Their bars and the links between them
// carry `data-critical` and turn to `palette-danger`; the others have
// slack. Drag Docs past Testing's end and the path moves to it.

const FEATURES = [scheduling(), criticalPath(), drag()] as const;

const task = (id: string, name: string, start: string, end: string) => ({
    id,
    type: "task" as const,
    start,
    end,
    data: { name },
});

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        task("design", "Design", "2026-12-01", "2026-12-05"),
        task("backend", "Back end", "2026-12-05", "2026-12-15"),
        task("frontend", "Front end", "2026-12-05", "2026-12-11"),
        task("testing", "Testing", "2026-12-15", "2026-12-19"),
        task("docs", "Docs", "2026-12-11", "2026-12-14"),
        {
            id: "release",
            type: "milestone",
            start: "2026-12-19",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "d-b",
            fromTaskId: "design",
            toTaskId: "backend",
            type: "finish-to-start",
        },
        {
            id: "d-f",
            fromTaskId: "design",
            toTaskId: "frontend",
            type: "finish-to-start",
        },
        {
            id: "b-t",
            fromTaskId: "backend",
            toTaskId: "testing",
            type: "finish-to-start",
        },
        {
            id: "f-t",
            fromTaskId: "frontend",
            toTaskId: "testing",
            type: "finish-to-start",
        },
        {
            id: "f-d",
            fromTaskId: "frontend",
            toTaskId: "docs",
            type: "finish-to-start",
        },
        {
            id: "t-r",
            fromTaskId: "testing",
            toTaskId: "release",
            type: "finish-to-start",
        },
        {
            id: "d-r",
            fromTaskId: "docs",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-27" } },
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
                <Gantt.Bar />
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttCriticalPath() {
    return (
        <Gantt.Root
            defaultDocument={PLAN}
            features={FEATURES}
            aria-label="Release plan"
            className="h-72"
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
            <Gantt.DragPreview />
        </Gantt.Root>
    );
}
