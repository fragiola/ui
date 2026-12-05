"use client";

import {
    type BarState,
    type GanttDocumentInput,
    type GanttTask,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
    useGanttValue,
} from "@fragiola/gantt-react";
import { selection } from "@fragiola/gantt-react/selection";
import { Gantt } from "#/components/ui/gantt";

// A project plan from the parts: a task list of three columns (the name,
// the start, the length) beside the timeline, in one treegrid. The Root is
// told `columns={3}`, so the timeline cell is the fourth column and the
// arrows walk them all; each column after the name sticks after the ones
// before it. Each phase's bars wear its palette, from the bar's className
// function. A press selects a task (selection()), Ctrl or Cmd adds one.

const FEATURES = [selection()] as const;

const task = (
    id: string,
    name: string,
    parentId: string,
    start: string,
    end: string,
    progress = 0,
) => ({
    id,
    parentId,
    type: "task" as const,
    start,
    end,
    progress,
    data: { name },
});

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "discovery", type: "summary", data: { name: "Discovery" } },
        task(
            "interviews",
            "User interviews",
            "discovery",
            "2026-12-01",
            "2026-12-08",
            1,
        ),
        task(
            "research",
            "Market research",
            "discovery",
            "2026-12-03",
            "2026-12-10",
            0.8,
        ),
        {
            id: "brief",
            parentId: "discovery",
            type: "milestone",
            start: "2026-12-10",
            data: { name: "Brief approved" },
        },
        { id: "design", type: "summary", data: { name: "Design" } },
        task(
            "wireframes",
            "Wireframes",
            "design",
            "2026-12-10",
            "2026-12-16",
            0.5,
        ),
        task(
            "visuals",
            "Visual design",
            "design",
            "2026-12-15",
            "2026-12-23",
            0.1,
        ),
        task("prototype", "Prototype", "design", "2026-12-21", "2026-12-29"),
        { id: "build", type: "summary", data: { name: "Build" } },
        task("api", "API", "build", "2026-12-28", "2027-01-08"),
        task("screens", "Screens", "build", "2027-01-04", "2027-01-15"),
        {
            id: "ship",
            parentId: "build",
            type: "milestone",
            start: "2027-01-15",
            data: { name: "Ship" },
        },
    ],
    links: [
        {
            id: "i-b",
            fromTaskId: "interviews",
            toTaskId: "brief",
            type: "finish-to-start",
        },
        {
            id: "r-b",
            fromTaskId: "research",
            toTaskId: "brief",
            type: "finish-to-start",
        },
        {
            id: "b-w",
            fromTaskId: "brief",
            toTaskId: "wireframes",
            type: "finish-to-start",
        },
        {
            id: "w-v",
            fromTaskId: "wireframes",
            toTaskId: "visuals",
            type: "start-to-start",
        },
        {
            id: "v-p",
            fromTaskId: "visuals",
            toTaskId: "prototype",
            type: "finish-to-start",
        },
        {
            id: "p-a",
            fromTaskId: "prototype",
            toTaskId: "api",
            type: "finish-to-start",
        },
        {
            id: "a-s",
            fromTaskId: "api",
            toTaskId: "screens",
            type: "start-to-start",
        },
        {
            id: "s-s",
            fromTaskId: "screens",
            toTaskId: "ship",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2027-01-24" },
        cellWidth: 32,
    },
};

// Each phase's palette: a bar takes its phase's (a summary its own).
const PALETTES: Record<string, string> = {
    discovery: "palette-blue",
    design: "palette-purple",
    build: "palette-green",
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const barPalette = (state: BarState) =>
    PALETTES[state.task.parentId ?? state.task.id];

const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

// A task's start and its length in days: its own, or a summary's span.
function Span({ taskId, part }: { taskId: string; part: "start" | "length" }) {
    const span = useGanttValue((model) =>
        model.get("task-span-by", { taskId }),
    );
    if (!span) return null;
    if (part === "start") return <>{day.format(span.start)}</>;
    const days = Math.round((span.end - span.start) / 86_400_000);
    return <>{days > 0 ? `${days} d` : "—"}</>;
}

function scaleCell(cell: ScaleCell) {
    return (
        <Gantt.ScaleCell cell={cell}>
            {cell.parts.map((part) => part.value).join("")}
        </Gantt.ScaleCell>
    );
}

// The top scale row starts with the list's three column headers, the
// others with the list's place.
function scaleRow(_row: ScaleRow, index: number) {
    return (
        <Gantt.ScaleRow
            index={index}
            render={(props: RenderedProps) => (
                <div {...props}>
                    {index === 0 ? (
                        <>
                            <Gantt.ListHeader>Task</Gantt.ListHeader>
                            <Gantt.ListHeader column={1}>
                                Start
                            </Gantt.ListHeader>
                            <Gantt.ListHeader column={2}>
                                Length
                            </Gantt.ListHeader>
                        </>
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
            <Gantt.Cell column={1}>
                <Span taskId={task.id} part="start" />
            </Gantt.Cell>
            <Gantt.Cell column={2}>
                <Span taskId={task.id} part="length" />
            </Gantt.Cell>
            <Gantt.TimelineCell aria-label={nameOf(task)}>
                <Gantt.Bar className={barPalette}>
                    {task.type === "task" && <Gantt.Progress />}
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttProjectPlan() {
    return (
        <Gantt.Root
            defaultDocument={PLAN}
            features={FEATURES}
            columns={3}
            aria-label="Product release plan"
            className="h-120"
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
        </Gantt.Root>
    );
}
