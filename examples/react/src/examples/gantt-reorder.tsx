"use client";

import type {
    GanttDocumentInput,
    GanttTask,
    RenderedProps,
    ScaleCell,
    ScaleRow,
} from "@fragiola/gantt-react";
import { reorder } from "@fragiola/gantt-react/reorder";
import { Gantt } from "#/components/ui/gantt";

// Reordering rows: reorder() moves a task with its whole branch. Drag a
// row by its list cell: the DropIndicator draws a line before or after the
// row it would land at, or a box around a summary it would go inside, and
// turns danger where the move is refused (into its own branch). By
// keyboard, Alt and Up or Down move the focused row among its siblings,
// Alt and Right or Left indent and outdent it.

const FEATURES = [reorder()] as const;

const task = (
    id: string,
    name: string,
    parentId: string,
    start: string,
    end: string,
) => ({ id, parentId, type: "task" as const, start, end, data: { name } });

const BACKLOG: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "now", type: "summary", data: { name: "This sprint" } },
        task("login", "Sign-in page", "now", "2026-12-01", "2026-12-04"),
        task("reset", "Password reset", "now", "2026-12-03", "2026-12-08"),
        task("audit", "Audit log", "now", "2026-12-07", "2026-12-11"),
        { id: "next", type: "summary", data: { name: "Next sprint" } },
        task("export", "CSV export", "next", "2026-12-14", "2026-12-17"),
        task("billing", "Billing page", "next", "2026-12-15", "2026-12-22"),
        { id: "later", type: "summary", data: { name: "Later" } },
        task("themes", "Custom themes", "later", "2026-12-28", "2027-01-04"),
    ],
    links: [],
    settings: {
        range: { start: "2026-11-29", end: "2027-01-10" },
        cellWidth: 28,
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
                        <Gantt.ListHeader>Item</Gantt.ListHeader>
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
            <Gantt.Cell className="cursor-grab">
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

export default function GanttReorder() {
    return (
        <Gantt.Root
            defaultDocument={BACKLOG}
            features={FEATURES}
            aria-label="Backlog"
            className="h-96"
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
            <Gantt.DropIndicator />
        </Gantt.Root>
    );
}
