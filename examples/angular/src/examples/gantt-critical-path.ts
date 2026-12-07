import { Component } from "@angular/core";
import type {
    GanttDocumentInput,
    GanttTask,
    ScaleCell,
} from "@fragiola/gantt-angular";
import { criticalPath } from "@fragiola/gantt-angular/critical-path";
import { drag } from "@fragiola/gantt-angular/drag";
import { scheduling } from "@fragiola/gantt-angular/scheduling";
import { GANTT } from "#/components/ui/gantt";

// The critical path: criticalPath() (with scheduling()) finds the tasks
// whose delay delays the release. Their bars and the links between them
// carry `data-critical` and turn to `palette-danger`; the others have
// slack. Drag Docs past Testing's end and the path moves to it.

const FEATURES = [scheduling(), criticalPath(), drag()] as const;

const task = (id: string, name: string, start: string, end: string) => ({
    id,
    type: "task" as const,
    start,
    end,
    data: { name },
});

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        task("design", "Design", "2026-12-01", "2026-12-05"),
        task("backend", "Back end", "2026-12-05", "2026-12-15"),
        task("frontend", "Front end", "2026-12-05", "2026-12-11"),
        task("testing", "Testing", "2026-12-15", "2026-12-19"),
        task("docs", "Docs", "2026-12-11", "2026-12-14"),
        {
            id: "release",
            type: "milestone",
            start: "2026-12-19",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "d-b",
            fromTaskId: "design",
            toTaskId: "backend",
            type: "finish-to-start",
        },
        {
            id: "d-f",
            fromTaskId: "design",
            toTaskId: "frontend",
            type: "finish-to-start",
        },
        {
            id: "b-t",
            fromTaskId: "backend",
            toTaskId: "testing",
            type: "finish-to-start",
        },
        {
            id: "f-t",
            fromTaskId: "frontend",
            toTaskId: "testing",
            type: "finish-to-start",
        },
        {
            id: "f-d",
            fromTaskId: "frontend",
            toTaskId: "docs",
            type: "finish-to-start",
        },
        {
            id: "t-r",
            fromTaskId: "testing",
            toTaskId: "release",
            type: "finish-to-start",
        },
        {
            id: "d-r",
            fromTaskId: "docs",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-27" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-critical-path",
    imports: [GANTT],
    template: `
        <div fuiGanttRoot [defaultDocument]="plan" [features]="features" aria-label="Release plan" class="h-72">
            <div fuiGanttScale>
                <ng-template ganttScaleItem let-index="index">
                    <div fuiGanttScaleRow [index]="index">
                        @if (index === 0) {
                            <div fuiGanttListHeader>Task</div>
                        } @else {
                            <div fuiGanttListSpacer></div>
                        }
                        <ng-template ganttScaleRowItem let-cell>
                            <div fuiGanttScaleCell [cell]="cell">{{ label(cell) }}</div>
                        </ng-template>
                    </div>
                </ng-template>
            </div>
            <div fuiGanttRows>
                <ng-template ganttRowsItem let-task>
                    <div fuiGanttRow>
                        <div fuiGanttCell>
                            <span fuiGanttToggle></span>
                            <span fuiGanttTaskName>{{ nameOf(task) }}</span>
                        </div>
                        <div fuiGanttTimelineCell [attr.aria-label]="nameOf(task)">
                            <div fuiGanttBar></div>
                        </div>
                    </div>
                </ng-template>
            </div>
            <svg fuiGanttLinks>
                <ng-template ganttLinksItem let-linkId>
                    <svg:g fuiGanttLink [linkId]="linkId" />
                </ng-template>
            </svg>
            <div fuiGanttDragPreview></div>
        </div>
    `,
})
export default class GanttCriticalPath {
    protected readonly plan = PLAN;
    protected readonly features = FEATURES;
    protected readonly nameOf = nameOf;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
