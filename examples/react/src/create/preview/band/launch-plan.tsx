import type { GanttDocumentInput } from "@fragiola/gantt-react";
import { Gantt } from "#/components/ui/gantt";

// Gantt's panel: a launch plan around today, two phases and a milestone.
// The chart is the panel edge to edge: it gives up its own frame.

// This week's Monday plus `days`, as a document date (`YYYY-MM-DD`).
function day(days: number): string {
    const today = new Date();
    const date = new Date(
        Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - ((today.getDay() + 6) % 7) + days,
        ),
    );
    return date.toISOString().slice(0, 10);
}

const task = (
    id: string,
    parentId: string,
    name: string,
    start: number,
    end: number,
    progress = 0,
) => ({
    id,
    parentId,
    type: "task" as const,
    start: day(start),
    end: day(end),
    progress,
    data: { name },
});

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "plan", type: "summary", data: { name: "Planning" } },
        task("brief", "plan", "Brief", 0, 3, 1),
        task("research", "plan", "Research", 1, 5, 0.8),
        task("design", "plan", "Design", 3, 8, 0.5),
        { id: "deliver", type: "summary", data: { name: "Delivery" } },
        task("build", "deliver", "Build", 8, 15, 0.2),
        task("content", "deliver", "Content", 10, 16),
        task("test", "deliver", "Test", 13, 18),
        {
            id: "launch",
            type: "milestone",
            start: day(18),
            data: { name: "Launch" },
        },
    ],
    links: [
        {
            id: "brief-design",
            fromTaskId: "brief",
            toTaskId: "design",
            type: "finish-to-start",
        },
        {
            id: "design-build",
            fromTaskId: "design",
            toTaskId: "build",
            type: "finish-to-start",
        },
        {
            id: "build-test",
            fromTaskId: "build",
            toTaskId: "test",
            type: "start-to-start",
        },
        {
            id: "test-launch",
            fromTaskId: "test",
            toTaskId: "launch",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: day(-3), end: day(28) } },
};

export function LaunchPlan() {
    return (
        <Gantt.Template.Simple
            defaultDocument={PLAN}
            aria-label="Website launch plan"
            className="h-full rounded-none border-0"
        />
    );
}
