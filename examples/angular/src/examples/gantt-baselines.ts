import { Component } from "@angular/core";
import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { baselines } from "@fragiola/gantt-angular/baselines";
import { drag } from "@fragiola/gantt-angular/drag";
import { CLICKABLE } from "#/components/atoms/clickable";
import { GANTT } from "#/components/ui/gantt";

// Baselines: baselines() keeps each task's planned span (`baseline`) and the
// Baseline part draws it as a `line` ghost under the bar, so the slip shows.
// Move a bar and the ghost stays where it was planned; "Set baseline" runs
// `project.set-baseline`, which takes today's plan as the new one.

const FEATURES = [baselines(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "survey",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-05",
            baseline: { start: "2026-12-01", end: "2026-12-04" },
            data: { name: "Site survey" },
        },
        {
            id: "permits",
            type: "task",
            start: "2026-12-05",
            end: "2026-12-12",
            baseline: { start: "2026-12-04", end: "2026-12-09" },
            data: { name: "Permits" },
        },
        {
            id: "foundation",
            type: "task",
            start: "2026-12-12",
            end: "2026-12-19",
            baseline: { start: "2026-12-09", end: "2026-12-16" },
            data: { name: "Foundation" },
        },
        {
            id: "frame",
            type: "task",
            start: "2026-12-19",
            end: "2026-12-24",
            baseline: { start: "2026-12-16", end: "2026-12-23" },
            data: { name: "Framing" },
        },
    ],
    links: [
        {
            id: "s-p",
            fromTaskId: "survey",
            toTaskId: "permits",
            type: "finish-to-start",
        },
        {
            id: "p-f",
            fromTaskId: "permits",
            toTaskId: "foundation",
            type: "finish-to-start",
        },
        {
            id: "f-f",
            fromTaskId: "foundation",
            toTaskId: "frame",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-30" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-baselines",
    imports: [CLICKABLE, GANTT],
    template: `
        <div class="flex w-full flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
                <p class="text-sm text-palette-accent/85">The ghost under each bar is its planned span.</p>
                <button fuiClickableButton variant="outline" size="sm" (click)="setBaseline()">Set baseline</button>
            </div>
            <div fuiGanttRoot [model]="model" aria-label="Building works" class="h-56">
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
                                <div fuiGanttBaseline></div>
                                <div fuiGanttBar>
                                    <div fuiGanttResizeHandle edge="start"></div>
                                    <div fuiGanttResizeHandle edge="end"></div>
                                </div>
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
        </div>
    `,
})
export default class GanttBaselines {
    protected readonly model = createGanttModel(PLAN, { features: FEATURES });
    protected readonly nameOf = nameOf;

    protected setBaseline(): void {
        this.model.run("project.set-baseline", {});
    }

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
