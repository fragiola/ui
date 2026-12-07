import { Component } from "@angular/core";
import type {
    GanttDocumentInput,
    GanttTask,
    ScaleCell,
} from "@fragiola/gantt-angular";
import { drag } from "@fragiola/gantt-angular/drag";
import { scheduling } from "@fragiola/gantt-angular/scheduling";
import { workingTime } from "@fragiola/gantt-angular/working-time";
import { GANTT } from "#/components/ui/gantt";

// Working time and auto-scheduling: workingTime() reads the document's
// working weekdays and its holidays (Christmas and New Year's Day), so a
// duration counts working days and a move keeps them — a five-day task
// moved over a weekend still takes five working days. Non-working days
// carry `data-non-working`, which the scale stripes. scheduling() keeps
// every task as early as its links allow: drag Build later, and Test and
// the release follow.

const FEATURES = [workingTime(), scheduling(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "spec",
            type: "task",
            start: "2026-12-14",
            end: "2026-12-17",
            data: { name: "Spec" },
        },
        {
            id: "build",
            type: "task",
            start: "2026-12-17",
            end: "2026-12-24",
            data: { name: "Build" },
        },
        {
            id: "test",
            type: "task",
            start: "2026-12-28",
            end: "2026-12-31",
            data: { name: "Test" },
        },
        {
            id: "release",
            type: "milestone",
            start: "2027-01-04",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "spec-build",
            fromTaskId: "spec",
            toTaskId: "build",
            type: "finish-to-start",
        },
        {
            id: "build-test",
            fromTaskId: "build",
            toTaskId: "test",
            type: "finish-to-start",
        },
        {
            id: "test-release",
            fromTaskId: "test",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-12-13", end: "2027-01-17" },
        cellWidth: 32,
        workingTime: {
            weekdays: [1, 2, 3, 4, 5],
            exceptions: [
                { date: "2026-12-25", working: false },
                { date: "2027-01-01", working: false },
            ],
        },
    },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-working-time",
    imports: [GANTT],
    template: `
        <div fuiGanttRoot [defaultDocument]="plan" [features]="features" aria-label="Release over the holidays" class="h-60">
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
                            <div fuiGanttBar>@if (task.type === "task") {
                                    <div fuiGanttResizeHandle edge="start"></div>
                                    <div fuiGanttResizeHandle edge="end"></div>
                                }</div>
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
export default class GanttWorkingTime {
    protected readonly plan = PLAN;
    protected readonly features = FEATURES;
    protected readonly nameOf = nameOf;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
