import { Component } from "@angular/core";
import type { GanttDocumentInput } from "@fragiola/gantt-angular";
import { GANTT } from "#/components/ui/gantt";

// A Gantt chart in one line: GanttTemplateSimple draws the scale (months
// over days) above the task list and the timeline, with the links between
// the bars. Drag a bar to move it, pull its edge to resize it, its knob to
// set its progress, a dot past its end to link it to another task; press a
// task to select it. The arrows walk the cells, Right and Left open and
// close a phase, Space holds a bar for the arrows to move. The document is
// data: each task's name is its `data.name`.

// This week's Monday plus `days`, as a document date (`YYYY-MM-DD`), so the
// plan is always around today.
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

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "plan", type: "summary", data: { name: "Planning" } },
        {
            id: "brief",
            parentId: "plan",
            type: "task",
            start: day(0),
            end: day(3),
            progress: 1,
            data: { name: "Brief" },
        },
        {
            id: "design",
            parentId: "plan",
            type: "task",
            start: day(2),
            end: day(7),
            progress: 0.6,
            data: { name: "Design" },
        },
        { id: "deliver", type: "summary", data: { name: "Delivery" } },
        {
            id: "build",
            parentId: "deliver",
            type: "task",
            start: day(7),
            end: day(14),
            progress: 0.2,
            data: { name: "Build" },
        },
        {
            id: "test",
            parentId: "deliver",
            type: "task",
            start: day(12),
            end: day(17),
            data: { name: "Test" },
        },
        {
            id: "launch",
            type: "milestone",
            start: day(17),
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

@Component({
    selector: "example-gantt",
    imports: [GANTT],
    template: `<div fuiGanttTemplateSimple [defaultDocument]="plan" aria-label="Website launch plan"></div>`,
})
export default class GanttDemo {
    protected readonly plan = PLAN;
}
