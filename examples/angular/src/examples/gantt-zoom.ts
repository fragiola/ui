import { Component } from "@angular/core";
import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { DEFAULT_LEVELS, zoom } from "@fragiola/gantt-angular/zoom";
import { GANTT } from "#/components/ui/gantt";

// Zoom levels: zoom() makes the scale rows and the cell width model state,
// chosen by level — years over months, months over weeks (where it opens), months over days
// — and steps the cell width between each level's bounds. The GanttZoomControl
// (the registry's Button Group) runs `zoom.out` and `zoom.in` and turns off
// at either end; Ctrl or Cmd and the wheel over the chart zoom at the
// pointer. The model is made here, so the toolbar above the chart reads it.

const FEATURES = [zoom({ levels: DEFAULT_LEVELS, level: 1 })] as const;

const task = (id: string, name: string, start: string, end: string) => ({
    id,
    type: "task" as const,
    start,
    end,
    data: { name },
});

const ROADMAP: GanttDocumentInput = {
    version: 1,
    tasks: [
        task("research", "Research", "2026-12-01", "2027-01-15"),
        task("alpha", "Alpha", "2027-01-11", "2027-03-01"),
        task("beta", "Beta", "2027-02-22", "2027-04-26"),
        task("launch", "Launch campaign", "2027-04-12", "2027-05-31"),
        task("support", "Support", "2027-05-17", "2027-08-30"),
    ],
    links: [
        {
            id: "r-a",
            fromTaskId: "research",
            toTaskId: "alpha",
            type: "finish-to-start",
        },
        {
            id: "a-b",
            fromTaskId: "alpha",
            toTaskId: "beta",
            type: "finish-to-start",
        },
        {
            id: "b-l",
            fromTaskId: "beta",
            toTaskId: "launch",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-30", end: "2027-09-27" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-zoom",
    imports: [GANTT],
    template: `
        <div class="flex w-full flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
                <p class="text-sm font-medium">2027 roadmap</p>
                <div fuiGanttZoomControl [model]="model"></div>
            </div>
            <div fuiGanttRoot [model]="model" aria-label="2027 roadmap" class="h-64">
                <div fuiGanttScale>
                    <ng-template ganttScaleItem let-index="index">
                        <div fuiGanttScaleRow [index]="index">
                            @if (index === 0) {
                                <div fuiGanttListHeader>Stage</div>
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
            </div>
        </div>
    `,
})
export default class GanttZoom {
    protected readonly model = createGanttModel(ROADMAP, {
        features: FEATURES,
    });
    protected readonly nameOf = nameOf;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
