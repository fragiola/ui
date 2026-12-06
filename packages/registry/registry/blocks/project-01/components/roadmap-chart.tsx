"use client";

import {
    createGanttModel,
    type EngineEvent,
    type GanttDocumentInput,
    type GanttTask,
    type RenderedProps,
    type ScaleCell,
    type ScaleRow,
} from "@fragiola/gantt-react";
import { criticalPath } from "@fragiola/gantt-react/critical-path";
import { type DragPreviewState, drag } from "@fragiola/gantt-react/drag";
import { linking } from "@fragiola/gantt-react/linking";
import { scheduling } from "@fragiola/gantt-react/scheduling";
import { selection } from "@fragiola/gantt-react/selection";
import { zoom } from "@fragiola/gantt-react/zoom";
import { useCallback } from "react";
import { Badge } from "#/atoms/badge";
import {
    dataOf,
    formatSpan,
    paletteOf,
    personOf,
    ZOOM_LEVELS,
} from "#/blocks/project-01/data";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Gantt } from "#/ui/gantt";

// The roadmap's chart: the phases (summaries), their tasks and milestones
// in the list, each task's owner beside its name while the block is wide,
// and the timeline, where a bar moves, resizes, sets its progress and links
// to another by pointer and keyboard. A bar wears its phase's palette, or
// `palette-danger` on the critical path.

/**
 * The roadmap's model, from a document: one task selected at a time, drag,
 * linking, the zoom (at `level`), scheduling (a task pushed later pushes
 * the ones after it) and, with `critical`, the critical path. The features
 * are fixed for a model's life: the critical path's toggle makes a new
 * model from the current document.
 */
export function createRoadmap(
    document: GanttDocumentInput,
    { critical, level }: { critical: boolean; level: number },
) {
    return createGanttModel(document, {
        features: [
            selection({ mode: "single" }),
            drag(),
            linking(),
            zoom({ levels: ZOOM_LEVELS, level }),
            scheduling(),
            ...(critical ? [criticalPath()] : []),
        ],
    });
}

export type Roadmap = ReturnType<typeof createRoadmap>;

type AnnounceEvent = Extract<EngineEvent, { type: "announce" }>;

function scaleCell(cell: ScaleCell) {
    return (
        <Gantt.ScaleCell cell={cell}>
            {cell.parts.map((part) => part.value).join("")}
        </Gantt.ScaleCell>
    );
}

function link(linkId: string) {
    return <Gantt.Link linkId={linkId} />;
}

// Where a dragged bar would land, above it: its dates, or its progress.
function candidate({ preview }: DragPreviewState) {
    return (
        <Badge
            variant="solid"
            className="absolute -top-1 start-0 -translate-y-full whitespace-nowrap"
        >
            {preview.mode === "progress"
                ? `${Math.round((preview.progress ?? 0) * 100)}%`
                : formatSpan(preview.start, preview.end)}
        </Badge>
    );
}

export function RoadmapChart({
    model,
    narrow,
    selected,
    onSelectedChange,
    onAnnounce,
    label,
}: {
    model: Roadmap;
    /** the list keeps only the task names, narrower */
    narrow: boolean;
    selected: readonly string[];
    onSelectedChange: (taskIds: readonly string[]) => void;
    onAnnounce: (event: AnnounceEvent) => void;
    label: string;
}) {
    const scaleRow = useCallback(
        (_row: ScaleRow, index: number) => (
            <Gantt.ScaleRow
                index={index}
                render={(props: RenderedProps) => (
                    <div {...props}>
                        {index === 0 ? (
                            <>
                                <Gantt.ListHeader>Task</Gantt.ListHeader>
                                {!narrow && (
                                    <Gantt.ListHeader column={1}>
                                        Owner
                                    </Gantt.ListHeader>
                                )}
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
        ),
        [narrow],
    );

    const row = useCallback(
        (task: GanttTask) => {
            const { name, assignee } = dataOf(task);
            const person = personOf(assignee);
            return (
                <Gantt.Row>
                    <Gantt.Cell>
                        <Gantt.Toggle />
                        <Gantt.TaskName>{name}</Gantt.TaskName>
                    </Gantt.Cell>
                    {!narrow && (
                        <Gantt.Cell column={1}>
                            {person && (
                                <>
                                    <Avatar.Root
                                        aria-hidden="true"
                                        className="size-6"
                                    >
                                        <Avatar.Fallback className="text-xs">
                                            {person.initials}
                                        </Avatar.Fallback>
                                    </Avatar.Root>
                                    <span className="sr-only">
                                        {person.label}
                                    </span>
                                </>
                            )}
                        </Gantt.Cell>
                    )}
                    <Gantt.TimelineCell aria-label={name}>
                        <Gantt.Bar
                            className={(state) =>
                                state.critical || state.refused
                                    ? undefined
                                    : paletteOf(state.task)
                            }
                        >
                            {task.type === "task" && (
                                <>
                                    <Gantt.Progress>
                                        <Gantt.ProgressHandle />
                                    </Gantt.Progress>
                                    <Gantt.ResizeHandle edge="start" />
                                    <Gantt.ResizeHandle edge="end" />
                                </>
                            )}
                            {task.type !== "summary" && (
                                <>
                                    <Gantt.LinkHandle end="start" />
                                    <Gantt.LinkHandle end="finish" />
                                </>
                            )}
                        </Gantt.Bar>
                    </Gantt.TimelineCell>
                </Gantt.Row>
            );
        },
        [narrow],
    );

    return (
        <Gantt.Root
            model={model}
            columns={narrow ? 1 : 2}
            selected={selected}
            onSelectedChange={onSelectedChange}
            onAnnounce={onAnnounce}
            aria-label={label}
            className={cn(
                "min-h-0 flex-1 [--gantt-column:--spacing(16)]",
                narrow && "[--gantt-name:--spacing(44)]",
            )}
        >
            <Gantt.Scale>{scaleRow}</Gantt.Scale>
            <Gantt.Rows>{row}</Gantt.Rows>
            <Gantt.Links>{link}</Gantt.Links>
            <Gantt.DragPreview>{candidate}</Gantt.DragPreview>
            <Gantt.LinkPreview />
        </Gantt.Root>
    );
}
