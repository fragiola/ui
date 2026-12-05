"use client";

import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type LinkType,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
} from "@fragiola/gantt-react";
import { linking } from "@fragiola/gantt-react/linking";
import { useCallback, useEffect, useState } from "react";
import { Gantt } from "#/components/ui/gantt";

// Linking tasks: linking() takes a press on a LinkHandle (the ring past
// either end of a bar, shown while its row is hovered) and draws the
// LinkPreview to the pointer; released on another bar's end, it adds a
// link of the type the two ends make (finish to start, start to start, …).
// The preview turns danger where the model refuses the link (a cycle, the
// same task). By keyboard, Enter on a bar's cell starts a link from its
// finish. A press on a link picks it (the Root's onLinkClick; the app marks
// it `data-selected`, which the Link styles); Delete removes it through the
// model's `link.remove`.

const FEATURES = [linking()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "copy",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-04",
            data: { name: "Copy" },
        },
        {
            id: "layout",
            type: "task",
            start: "2026-12-02",
            end: "2026-12-07",
            data: { name: "Layout" },
        },
        {
            id: "images",
            type: "task",
            start: "2026-12-07",
            end: "2026-12-10",
            data: { name: "Images" },
        },
        {
            id: "proof",
            type: "task",
            start: "2026-12-10",
            end: "2026-12-12",
            data: { name: "Proofreading" },
        },
        {
            id: "print",
            type: "milestone",
            start: "2026-12-14",
            data: { name: "To print" },
        },
    ],
    links: [
        {
            id: "copy-layout",
            fromTaskId: "copy",
            toTaskId: "layout",
            type: "start-to-start",
        },
        {
            id: "layout-images",
            fromTaskId: "layout",
            toTaskId: "images",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2026-12-20" },
        cellWidth: 28,
    },
};

const TYPES: Record<LinkType, string> = {
    "finish-to-start": "finish to start",
    "start-to-start": "start to start",
    "finish-to-finish": "finish to finish",
    "start-to-finish": "start to finish",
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
                    <Gantt.LinkHandle end="start" />
                    <Gantt.LinkHandle end="finish" />
                </Gantt.Bar>
            </Gantt.TimelineCell>
        </Gantt.Row>
    );
}

export default function GanttLinking() {
    const [model] = useState(() =>
        createGanttModel(PLAN, { features: FEATURES }),
    );
    const [picked, setPicked] = useState<string | null>(null);
    const [links, setLinks] = useState(() => model.state.links);
    useEffect(
        () => model.subscribe(() => setLinks(model.state.links)),
        [model],
    );
    const link = useCallback(
        (linkId: string) => (
            <Gantt.Link
                linkId={linkId}
                data-selected={linkId === picked ? "" : undefined}
            />
        ),
        [picked],
    );
    const describe = (linkId: string) => {
        const found = links.find((l) => l.id === linkId);
        if (!found) return "";
        const from = model.get("task-by", { id: found.fromTaskId });
        const to = model.get("task-by", { id: found.toTaskId });
        return `${from ? nameOf(from) : ""} → ${to ? nameOf(to) : ""}, ${TYPES[found.type]}`;
    };
    return (
        <div className="flex w-full flex-col gap-2">
            <Gantt.Root
                model={model}
                aria-label="Brochure"
                className="h-64"
                onLinkClick={(event) => setPicked(event.linkId)}
                onKeyDown={(event) => {
                    if (event.key !== "Delete" || !picked) return;
                    model.run("link.remove", { linkId: picked });
                    setPicked(null);
                }}
            >
                <Gantt.Scale>{scaleRow}</Gantt.Scale>
                <Gantt.Rows>{row}</Gantt.Rows>
                <Gantt.Links>{link}</Gantt.Links>
                <Gantt.LinkPreview />
            </Gantt.Root>
            <p role="status" className="text-sm text-palette-accent/85">
                {picked
                    ? `${describe(picked)} — Delete removes it.`
                    : `${links.length} links. Draw one from a ring past a bar's end.`}
            </p>
        </div>
    );
}
