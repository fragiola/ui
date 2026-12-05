"use client";

import {
    type AnyTypes,
    type GanttDocument,
    type GanttTask,
    type GanttTypes,
    type RenderedProps,
    type RootProps,
    type ScaleCell as ScaleCellLayout,
    type ScaleRow as ScaleRowLayout,
    useGantt,
} from "@fragiola/gantt-react";
import { drag } from "@fragiola/gantt-react/drag";
import { linking } from "@fragiola/gantt-react/linking";
import { selection } from "@fragiola/gantt-react/selection";
import * as React from "react";
import {
    DragPreview,
    ProgressHandle,
    ResizeHandle,
} from "../features/bar-drag";
import { LinkHandle, LinkPreview } from "../features/linking";
import { ListHeader, ListSpacer, TaskName } from "../layout";
import {
    Bar,
    Cell,
    Link,
    Links,
    Progress,
    Root,
    Row,
    Rows,
    Scale,
    ScaleCell,
    ScaleRow,
    TimelineCell,
    Toggle,
} from "../parts";

// Gantt.Template.Simple — a whole Gantt chart in one line, from its
// document:
//
//   const PLAN = {
//       version: 1,
//       tasks: [
//           { id: "design", type: "task", start: "2026-12-01", end: "2026-12-04",
//             progress: 0.6, data: { name: "Design" } },
//           { id: "release", type: "milestone", start: "2026-12-04",
//             data: { name: "Release" } },
//       ],
//       links: [{ id: "l1", fromTaskId: "design", toTaskId: "release",
//                 type: "finish-to-start" }],
//   };
//   <Gantt.Template.Simple defaultDocument={PLAN} aria-label="Plan" />
//
// The scale (the document's scale rows, each cell's `Intl` label) above the
// rows: the task list of one column (each task's name, a summary's toggle,
// indented by level) beside the timeline (each task's bar with its
// progress, a summary's and a milestone's own shape), and the links between
// them. A bar moves and resizes by pointer and keyboard, its progress has a
// handle, a link is drawn from either end of a bar, and a press selects a
// task. Its features: selection, drag and linking. It is assembled from the
// `Gantt.*` parts and nothing else: a chart that outgrows it (more columns,
// a bar's palette per task, zoom, working time, the critical path,
// baselines, reorder) copies this file and edits the parts. Other templates
// are examples to copy, never registry code.
//
// The model: the Root makes it from `defaultDocument`, read once at mount;
// `selected` and `onSelectedChange`, the engine's callbacks
// (`onTaskClick`, `onLinkClick`, `onAnnounce`) and every other Root prop are
// forwarded. `onDocumentChange` receives the document after every change
// (to save it); `taskName` names a task (its `data.name`, else its id) and
// `listLabel` heads the list ("Task").
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props: a bar's palette is the parts' className, in a
//    copy of this file.
// 3. One `className`, on the Root; the props stay flat and few.

const FEATURES = [selection(), drag(), linking()] as const;

type Features = typeof FEATURES;

type TemplateSimpleProps<T extends GanttTypes = AnyTypes> = Omit<
    RootProps<T, Features>,
    "children" | "model" | "features" | "render" | "columns"
> & {
    /** the list's header (default "Task") */
    listLabel?: string | undefined;
    /** a task's name in the list and the timeline cell's label (default its `data.name`, else its id) */
    taskName?: ((task: GanttTask<T>) => string) | undefined;
    /** the document after every change, to save it */
    onDocumentChange?: ((document: GanttDocument<T>) => void) | undefined;
};

// A task's `data.name` when it is text, else its id.
function nameOf(task: GanttTask): string {
    const data = task.data as { name?: unknown } | undefined;
    return typeof data?.name === "string" ? data.name : task.id;
}

// A scale cell's label: its `Intl` parts, joined.
function scaleCell(cell: ScaleCellLayout) {
    return (
        <ScaleCell cell={cell}>
            {cell.parts.map((part) => part.value).join("")}
        </ScaleCell>
    );
}

function link(linkId: string) {
    return <Link linkId={linkId} />;
}

// The document after every commit, to the app.
function DocumentChanges<T extends GanttTypes>({
    onChange,
}: {
    onChange: (document: GanttDocument<T>) => void;
}) {
    const { model } = useGantt<T>();
    const latest = React.useRef(onChange);
    latest.current = onChange;
    React.useEffect(
        () =>
            model.subscribe(() =>
                latest.current(model.get("gantt-json") as GanttDocument<T>),
            ),
        [model],
    );
    return null;
}

function TemplateSimple<T extends GanttTypes = AnyTypes>({
    listLabel = "Task",
    taskName,
    onDocumentChange,
    className,
    ...props
}: TemplateSimpleProps<T>) {
    const name = (taskName ?? nameOf) as (task: GanttTask<T>) => string;
    const scaleRow = React.useCallback(
        (_row: ScaleRowLayout, index: number) => (
            <ScaleRow
                index={index}
                render={(row: RenderedProps) => (
                    <div {...row}>
                        {index === 0 ? (
                            <ListHeader>{listLabel}</ListHeader>
                        ) : (
                            <ListSpacer />
                        )}
                        {row.children}
                    </div>
                )}
            >
                {scaleCell}
            </ScaleRow>
        ),
        [listLabel],
    );
    const row = React.useCallback(
        (task: GanttTask<T>) => (
            <Row<T>>
                <Cell<T>>
                    <Toggle />
                    <TaskName>{name(task)}</TaskName>
                </Cell>
                <TimelineCell<T> aria-label={name(task)}>
                    <Bar<T>>
                        {task.type === "task" && (
                            <>
                                <Progress>
                                    <ProgressHandle />
                                </Progress>
                                <ResizeHandle edge="start" />
                                <ResizeHandle edge="end" />
                            </>
                        )}
                        <LinkHandle end="start" />
                        <LinkHandle end="finish" />
                    </Bar>
                </TimelineCell>
            </Row>
        ),
        [name],
    );
    return (
        <Root<T, Features>
            {...(props as RootProps<T, Features>)}
            features={FEATURES}
            className={className}
        >
            {onDocumentChange && (
                <DocumentChanges<T> onChange={onDocumentChange} />
            )}
            <Scale>{scaleRow}</Scale>
            <Rows<T>>{row}</Rows>
            <Links>{link}</Links>
            <DragPreview />
            <LinkPreview />
        </Root>
    );
}

export { TemplateSimple };
