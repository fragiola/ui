import { Component, signal } from "@angular/core";
import type {
    GanttDocumentInput,
    GanttTask,
    ScaleCell,
} from "@fragiola/gantt-angular";
import { type DragPreviewState, drag } from "@fragiola/gantt-angular/drag";
import { GANTT } from "#/components/ui/gantt";

// Moving and resizing bars: drag() takes a press on a bar to move it, on a
// ResizeHandle at either end to move that end, on the ProgressHandle (the
// knob at the progress's end) to set the progress. While a drag runs, the
// DragPreview shows where the bar lands, with its candidate dates; the
// moves snap to whole days. By keyboard: Space on a bar's cell holds it,
// the arrows move it, Shift and the arrows resize it, Enter drops it, and
// the Root's (announce) tells what happened: the app words it (here, in
// the live line below).

const FEATURES = [drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "sketch",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-04",
            progress: 0.7,
            data: { name: "Sketch" },
        },
        {
            id: "review",
            type: "task",
            start: "2026-12-04",
            end: "2026-12-07",
            progress: 0.3,
            data: { name: "Review" },
        },
        {
            id: "polish",
            type: "task",
            start: "2026-12-08",
            end: "2026-12-14",
            data: { name: "Polish" },
        },
        {
            id: "handoff",
            type: "milestone",
            start: "2026-12-15",
            data: { name: "Hand-off" },
        },
    ],
    links: [
        {
            id: "sketch-review",
            fromTaskId: "sketch",
            toTaskId: "review",
            type: "finish-to-start",
        },
        {
            id: "review-polish",
            fromTaskId: "review",
            toTaskId: "polish",
            type: "finish-to-start",
        },
        {
            id: "polish-handoff",
            fromTaskId: "polish",
            toTaskId: "handoff",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-27" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const NAMES = Object.fromEntries(
    PLAN.tasks.map((task) => [task.id, (task.data as { name: string }).name]),
);

// The words of a keyboard drag, from what the engine announces.
function sentence(event: {
    kind: string;
    taskId?: string | undefined;
    start?: string | undefined;
    end?: string | undefined;
}): string {
    const name = NAMES[event.taskId ?? ""] ?? "The task";
    if (event.kind === "grab") return `${name} held: the arrows move it.`;
    if (event.kind === "move")
        return `${name} now starts ${event.start?.slice(0, 10)}.`;
    if (event.kind === "drop") return `${name} dropped.`;
    if (event.kind === "cancel") return `${name} back where it was.`;
    return "";
}

const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

// The candidate dates, as the preview's tooltip (an end is exclusive).
function candidate({ preview }: DragPreviewState): string {
    const start = Date.parse(`${preview.start.slice(0, 10)}T00:00:00Z`);
    const end = preview.end
        ? Date.parse(`${preview.end.slice(0, 10)}T00:00:00Z`) - 86_400_000
        : start;
    return preview.mode === "progress"
        ? `${Math.round((preview.progress ?? 0) * 100)}%`
        : end > start
          ? `${day.format(start)} – ${day.format(end)}`
          : day.format(start);
}

@Component({
    selector: "example-gantt-drag",
    imports: [GANTT],
    template: `
        <div class="flex w-full flex-col gap-2">
            <div
                fuiGanttRoot
                [defaultDocument]="plan"
                [features]="features"
                aria-label="Design sprint"
                class="h-64"
                (announce)="said.set(sentence($event))"
            >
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
                                <div fuiGanttBar>
                                    @if (task.type === "task") {
                                        <div fuiGanttProgress>
                                            <div fuiGanttProgressHandle></div>
                                        </div>
                                        <div fuiGanttResizeHandle edge="start"></div>
                                        <div fuiGanttResizeHandle edge="end"></div>
                                    }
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
                <div fuiGanttDragPreview>
                    <ng-template let-preview>
                        <span class="absolute -top-1 start-0 -translate-y-full rounded-md border border-palette-line bg-palette-base px-1.5 py-0.5 text-xs whitespace-nowrap text-palette-contrast shadow-sm">{{ candidate(preview) }}</span>
                    </ng-template>
                </div>
            </div>
            <p role="status" class="text-sm text-palette-accent/85">{{ said() }}</p>
        </div>
    `,
})
export default class GanttDrag {
    protected readonly plan = PLAN;
    protected readonly features = FEATURES;
    protected readonly nameOf = nameOf;
    protected readonly sentence = sentence;
    protected readonly candidate = candidate;
    protected readonly said = signal("Drag a bar, or press Space on its cell.");

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
