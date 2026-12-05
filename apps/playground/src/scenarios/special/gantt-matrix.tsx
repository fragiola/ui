import type { GanttDocumentInput } from "@fragiola/gantt-react";
import { Gantt } from "#/components/ui/gantt";

// The same chart under each condition, beside the default: two palette
// swaps on the root (the template's className: the rules, the bars, the
// links, the selection and the focus take it), each density (the rows —
// the model's row height, kept on the spacing scale by the Root — the
// scale rows, the list's widths and the bars' insets follow it),
// right-to-left (the list moves to the right, the toggles, the bars, the
// milestones' diamonds and the links mirror) and the other design axes on
// a frame. Dark comes from the toolbar.

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "plan", type: "summary", data: { name: "Planning" } },
        {
            id: "brief",
            parentId: "plan",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-03",
            progress: 1,
            data: { name: "Brief" },
        },
        {
            id: "design",
            parentId: "plan",
            type: "task",
            start: "2026-12-03",
            end: "2026-12-07",
            progress: 0.5,
            data: { name: "Design" },
        },
        {
            id: "build",
            type: "task",
            start: "2026-12-07",
            end: "2026-12-11",
            progress: 0.2,
            data: { name: "Build" },
        },
        {
            id: "launch",
            type: "milestone",
            start: "2026-12-11",
            data: { name: "Launch" },
        },
    ],
    links: [
        {
            id: "b-d",
            fromTaskId: "brief",
            toTaskId: "design",
            type: "finish-to-start",
        },
        {
            id: "d-b",
            fromTaskId: "design",
            toTaskId: "build",
            type: "finish-to-start",
        },
        {
            id: "b-l",
            fromTaskId: "build",
            toTaskId: "launch",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-30", end: "2026-12-14" },
        cellWidth: 28,
    },
};

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-raised", className: "palette-raised" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
];

export default function GanttMatrix() {
    return (
        <div className="grid w-[80rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <Gantt.Template.Simple
                        defaultDocument={PLAN}
                        aria-label={`Plan, ${label}`}
                        className={`h-72 ${className ?? ""}`}
                    />
                </figure>
            ))}
        </div>
    );
}
