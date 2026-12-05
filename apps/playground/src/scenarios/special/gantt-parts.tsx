import {
    type BarState,
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
} from "@fragiola/gantt-react";
import { baselines } from "@fragiola/gantt-react/baselines";
import { criticalPath } from "@fragiola/gantt-react/critical-path";
import { drag } from "@fragiola/gantt-react/drag";
import { linking } from "@fragiola/gantt-react/linking";
import { reorder } from "@fragiola/gantt-react/reorder";
import { scheduling } from "@fragiola/gantt-react/scheduling";
import { selection } from "@fragiola/gantt-react/selection";
import { workingTime } from "@fragiola/gantt-react/working-time";
import { DEFAULT_LEVELS, zoom } from "@fragiola/gantt-react/zoom";
import { useState } from "react";
import { Gantt } from "#/components/ui/gantt";

// Every part and every feature at once, so each state shows: two list
// columns, the toggle open and closed, two tasks selected (a selected row
// and a ringed bar), the critical path and its links in danger, a bar per
// palette, the baselines under the bars, the non-working days striped,
// the progress, resize and link handles (hover a row), the drag preview
// (drag a bar; Space holds one by keyboard, dashed), the link being drawn
// (from a ring; danger where refused), the drop indicator (drag a row by
// its name; a box inside a summary, danger into its own branch) and the
// zoom's buttons. Dark, the axes and RTL come from the toolbar.

const FEATURES = [
    selection(),
    workingTime(),
    scheduling(),
    criticalPath(),
    drag(),
    linking(),
    baselines(),
    reorder(),
    zoom({ levels: DEFAULT_LEVELS, level: 2 }),
] as const;

const task = (
    id: string,
    name: string,
    start: string,
    end: string,
    extra: Partial<GanttDocumentInput["tasks"][number]> = {},
) => ({ id, type: "task" as const, start, end, data: { name }, ...extra });

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "design", type: "summary", data: { name: "Design" } },
        task("research", "Research", "2026-12-01", "2026-12-04", {
            parentId: "design",
            progress: 1,
            baseline: { start: "2026-12-01", end: "2026-12-03" },
        }),
        task("mockups", "Mock-ups", "2026-12-04", "2026-12-10", {
            parentId: "design",
            progress: 0.4,
            baseline: { start: "2026-12-03", end: "2026-12-08" },
        }),
        { id: "build", type: "summary", data: { name: "Build" } },
        task("api", "API", "2026-12-10", "2026-12-17", {
            parentId: "build",
            progress: 0.1,
        }),
        task("ui", "Interface", "2026-12-10", "2026-12-14", {
            parentId: "build",
        }),
        {
            id: "later",
            type: "summary",
            expanded: false,
            data: { name: "Later" },
        },
        // Inside the release's window: a task ending after the release
        // would end the project, and the critical path would be this hidden
        // task alone (criticalPath() measures slack against the last end).
        task("hidden", "Hidden", "2026-12-14", "2026-12-16", {
            parentId: "later",
        }),
        {
            id: "release",
            type: "milestone",
            start: "2026-12-17",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "r-m",
            fromTaskId: "research",
            toTaskId: "mockups",
            type: "finish-to-start",
        },
        {
            id: "m-a",
            fromTaskId: "mockups",
            toTaskId: "api",
            type: "finish-to-start",
        },
        {
            id: "m-u",
            fromTaskId: "mockups",
            toTaskId: "ui",
            type: "finish-to-start",
        },
        {
            id: "a-r",
            fromTaskId: "api",
            toTaskId: "release",
            type: "finish-to-start",
        },
        {
            id: "u-r",
            fromTaskId: "ui",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2026-12-27" },
        cellWidth: 32,
        workingTime: { weekdays: [1, 2, 3, 4, 5] },
    },
};

const PALETTES: Record<string, string> = {
    ui: "palette-purple",
    hidden: "palette-green",
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const barClass = (state: BarState) => PALETTES[state.task.id];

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
                        <>
                            <Gantt.ListHeader>Task</Gantt.ListHeader>
                            <Gantt.ListHeader column={1}>Done</Gantt.ListHeader>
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
                {task.type === "task"
                    ? `${Math.round((task.progress ?? 0) * 100)}%`
                    : ""}
            </Gantt.Cell>
            <Gantt.TimelineCell aria-label={nameOf(task)}>
                <Gantt.Baseline />
                <Gantt.Bar className={barClass}>
                    {task.type === "task" && (
                        <>
                            <Gantt.Progress>
                                <Gantt.ProgressHandle />
                            </Gantt.Progress>
                            <Gantt.ResizeHandle edge="start" />
                            <Gantt.ResizeHandle edge="end" />
                        </>
                    )}
                    <Gantt.LinkHandle end="start" />
                    <Gantt.LinkHandle end="finish" />
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

export default function GanttParts() {
    const [model] = useState(() =>
        createGanttModel(PLAN, { features: FEATURES }),
    );
    return (
        <div className="flex w-[64rem] max-w-full flex-col gap-3">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Every part</p>
                <Gantt.ZoomControl model={model} />
            </div>
            <Gantt.Root
                model={model}
                columns={2}
                selected={["mockups", "ui"]}
                aria-label="Every part"
                className="h-[28rem]"
            >
                <Gantt.Scale>{scaleRow}</Gantt.Scale>
                <Gantt.Rows>{row}</Gantt.Rows>
                <Gantt.Links>{link}</Gantt.Links>
                <Gantt.DragPreview />
                <Gantt.LinkPreview />
                <Gantt.DropIndicator />
            </Gantt.Root>
        </div>
    );
}
