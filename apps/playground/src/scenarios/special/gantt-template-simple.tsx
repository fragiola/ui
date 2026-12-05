import type { GanttDocument, GanttDocumentInput } from "@fragiola/gantt-react";
import { useState } from "react";
import { Gantt } from "#/components/ui/gantt";

// Gantt.Template.Simple in four shapes: a plan with phases, milestones and
// every link type; the same plan read-only (`settings.readonly`: no handle
// takes a press); a plan in hours (an hour scale under the days); and
// empty (the scale and an empty list). The first saves its document on
// every change (`onDocumentChange`), shown below it.

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "a", type: "summary", data: { name: "Phase A" } },
        {
            id: "a1",
            parentId: "a",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-04",
            progress: 0.4,
            data: { name: "Task with a long name that truncates" },
        },
        {
            id: "a2",
            parentId: "a",
            type: "task",
            start: "2026-12-02",
            end: "2026-12-05",
            data: { name: "Start to start" },
        },
        {
            id: "a3",
            parentId: "a",
            type: "task",
            start: "2026-12-03",
            end: "2026-12-05",
            data: { name: "Finish to finish" },
        },
        {
            id: "b",
            type: "summary",
            expanded: false,
            data: { name: "Phase B (collapsed)" },
        },
        {
            id: "b1",
            parentId: "b",
            type: "task",
            start: "2026-12-06",
            end: "2026-12-09",
            data: { name: "Hidden" },
        },
        {
            id: "m",
            type: "milestone",
            start: "2026-12-09",
            data: { name: "Milestone" },
        },
        {
            id: "z",
            type: "task",
            start: "2026-12-09",
            end: "2026-12-12",
            progress: 1,
            data: { name: "Done" },
        },
    ],
    links: [
        { id: "l1", fromTaskId: "a1", toTaskId: "a2", type: "start-to-start" },
        {
            id: "l2",
            fromTaskId: "a1",
            toTaskId: "a3",
            type: "finish-to-finish",
        },
        { id: "l3", fromTaskId: "a3", toTaskId: "m", type: "finish-to-start" },
        { id: "l4", fromTaskId: "z", toTaskId: "m", type: "start-to-finish" },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2026-12-20" },
        cellWidth: 32,
    },
};

const HOURS: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "h1",
            type: "task",
            start: "2026-12-07T09:00:00Z",
            end: "2026-12-07T12:00:00Z",
            data: { name: "Morning" },
        },
        {
            id: "h2",
            type: "task",
            start: "2026-12-07T13:00:00Z",
            end: "2026-12-07T17:00:00Z",
            data: { name: "Afternoon" },
        },
    ],
    links: [
        { id: "h", fromTaskId: "h1", toTaskId: "h2", type: "finish-to-start" },
    ],
    settings: {
        scales: [
            { unit: "day", step: 1 },
            { unit: "hour", step: 1 },
        ],
        range: { start: "2026-12-07", end: "2026-12-08" },
        cellWidth: 36,
    },
};

export default function GanttTemplateSimple() {
    const [saved, setSaved] = useState<GanttDocument | null>(null);
    return (
        <div className="flex w-[60rem] max-w-full flex-col gap-8">
            <section className="flex flex-col gap-2">
                <Gantt.Template.Simple
                    defaultDocument={PLAN}
                    aria-label="A plan"
                    onDocumentChange={setSaved}
                />
                <p className="text-xs text-palette-accent/85">
                    {saved
                        ? `Saved: ${saved.tasks.length} tasks, ${saved.links?.length ?? 0} links.`
                        : "Not changed yet."}
                </p>
            </section>
            <Gantt.Template.Simple
                defaultDocument={{
                    ...PLAN,
                    settings: { ...PLAN.settings, readonly: true },
                }}
                aria-label="A read-only plan"
                listLabel="Read-only"
                className="h-72"
            />
            <Gantt.Template.Simple
                defaultDocument={HOURS}
                aria-label="A day in hours"
                listLabel="Slot"
                className="h-48"
            />
            <Gantt.Template.Simple
                defaultDocument={{ version: 1, tasks: [] }}
                aria-label="An empty plan"
                className="h-48"
            />
        </div>
    );
}
