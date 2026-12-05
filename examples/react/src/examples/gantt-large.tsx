"use client";

import type {
    GanttDocumentInput,
    GanttTask,
    RenderedProps,
    ScaleCell,
    ScaleRow,
} from "@fragiola/gantt-react";
import { Gantt } from "#/components/ui/gantt";

// A large plan: 100 phases of 49 tasks, 5,000 rows and as many links, built
// in code. Only the rows, the scale cells and the links in view are
// rendered, so scrolling either way stays smooth; the row height follows
// the design's density (the styled Root keeps it on the spacing scale), so
// the window is exact at any density.

const PHASES = 100;
const PER_PHASE = 49;

function addDays(date: string, days: number): string {
    const [y, m, d] = date.split("-").map(Number) as [number, number, number];
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function largePlan(): GanttDocumentInput {
    const tasks: GanttDocumentInput["tasks"][number][] = [];
    const links: NonNullable<GanttDocumentInput["links"]>[number][] = [];
    let previous: string | undefined;
    for (let p = 0; p < PHASES; p++) {
        tasks.push({
            id: `phase-${p}`,
            type: "summary",
            data: { name: `Phase ${p + 1}` },
        });
        for (let i = 0; i < PER_PHASE; i++) {
            const n = p * PER_PHASE + i;
            const id = `task-${n}`;
            const start = addDays("2026-12-01", Math.floor(n / 6) % 300);
            tasks.push({
                id,
                parentId: `phase-${p}`,
                type: "task",
                start,
                end: addDays(start, 2 + (n % 5)),
                progress: (n % 10) / 10,
                data: { name: `Task ${n + 1}` },
            });
            if (previous)
                links.push({
                    id: `${previous}-${id}`,
                    fromTaskId: previous,
                    toTaskId: id,
                    type: "finish-to-start",
                });
            previous = id;
        }
    }
    return {
        version: 1,
        tasks,
        links,
        settings: {
            range: { start: "2026-11-29", end: "2027-10-10" },
            cellWidth: 24,
        },
    };
}

const PLAN = largePlan();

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
                    {task.type === "task" && <Gantt.Progress />}
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttLarge() {
    return (
        <Gantt.Root
            defaultDocument={PLAN}
            aria-label="Five thousand tasks"
            className="h-120"
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
        </Gantt.Root>
    );
}
