import { Component, computed, Directive, input } from "@angular/core";
import {
    type BarState,
    type GanttDocumentInput,
    type GanttTask,
    injectGanttValue,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { selection } from "@fragiola/gantt-angular/selection";
import { GANTT } from "#/components/ui/gantt";

// A project plan from the parts: a task list of three columns (the name,
// the start, the length) beside the timeline, in one treegrid. The Root is
// told `[columns]="3"`, so the timeline cell is the fourth column and the
// arrows walk them all; each column after the name sticks after the ones
// before it. Each phase's bars wear its palette, from the bar's class
// function. A press selects a task (selection()), Ctrl or Cmd adds one.

const FEATURES = [selection()] as const;

const task = (
    id: string,
    name: string,
    parentId: string,
    start: string,
    end: string,
    progress = 0,
) => ({
    id,
    parentId,
    type: "task" as const,
    start,
    end,
    progress,
    data: { name },
});

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "discovery", type: "summary", data: { name: "Discovery" } },
        task(
            "interviews",
            "User interviews",
            "discovery",
            "2026-12-01",
            "2026-12-08",
            1,
        ),
        task(
            "research",
            "Market research",
            "discovery",
            "2026-12-03",
            "2026-12-10",
            0.8,
        ),
        {
            id: "brief",
            parentId: "discovery",
            type: "milestone",
            start: "2026-12-10",
            data: { name: "Brief approved" },
        },
        { id: "design", type: "summary", data: { name: "Design" } },
        task(
            "wireframes",
            "Wireframes",
            "design",
            "2026-12-10",
            "2026-12-16",
            0.5,
        ),
        task(
            "visuals",
            "Visual design",
            "design",
            "2026-12-15",
            "2026-12-23",
            0.1,
        ),
        task("prototype", "Prototype", "design", "2026-12-21", "2026-12-29"),
        { id: "build", type: "summary", data: { name: "Build" } },
        task("api", "API", "build", "2026-12-28", "2027-01-08"),
        task("screens", "Screens", "build", "2027-01-04", "2027-01-15"),
        {
            id: "ship",
            parentId: "build",
            type: "milestone",
            start: "2027-01-15",
            data: { name: "Ship" },
        },
    ],
    links: [
        {
            id: "i-b",
            fromTaskId: "interviews",
            toTaskId: "brief",
            type: "finish-to-start",
        },
        {
            id: "r-b",
            fromTaskId: "research",
            toTaskId: "brief",
            type: "finish-to-start",
        },
        {
            id: "b-w",
            fromTaskId: "brief",
            toTaskId: "wireframes",
            type: "finish-to-start",
        },
        {
            id: "w-v",
            fromTaskId: "wireframes",
            toTaskId: "visuals",
            type: "start-to-start",
        },
        {
            id: "v-p",
            fromTaskId: "visuals",
            toTaskId: "prototype",
            type: "finish-to-start",
        },
        {
            id: "p-a",
            fromTaskId: "prototype",
            toTaskId: "api",
            type: "finish-to-start",
        },
        {
            id: "a-s",
            fromTaskId: "api",
            toTaskId: "screens",
            type: "start-to-start",
        },
        {
            id: "s-s",
            fromTaskId: "screens",
            toTaskId: "ship",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2027-01-24" },
        cellWidth: 32,
    },
};

// Each phase's palette: a bar takes its phase's (a summary its own).
const PALETTES: Record<string, string> = {
    discovery: "palette-blue",
    design: "palette-purple",
    build: "palette-green",
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const barPalette = (state: BarState) =>
    PALETTES[state.task.parentId ?? state.task.id];

const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

// A task's start and its length in days: its own, or a summary's span (the
// text of the cell it is on).
@Directive({
    selector: "[exampleSpan]",
    host: { "[textContent]": "text()" },
})
class Span {
    readonly taskId = input.required<string>({ alias: "exampleSpan" });
    readonly part = input.required<"start" | "length">();
    private readonly span = injectGanttValue((model) =>
        model.get("task-span-by", { taskId: this.taskId() }),
    );
    protected readonly text = computed(() => {
        const span = this.span();
        if (!span) return "";
        if (this.part() === "start") return day.format(span.start);
        const days = Math.round((span.end - span.start) / 86_400_000);
        return days > 0 ? `${days} d` : "—";
    });
}

@Component({
    selector: "example-gantt-project-plan",
    imports: [GANTT, Span],
    template: `
        <div
            fuiGanttRoot
            [defaultDocument]="plan"
            [features]="features"
            [columns]="3"
            aria-label="Product release plan"
            class="h-120"
        >
            <!-- the top scale row starts with the list's three column headers, the others with the list's place -->
            <div fuiGanttScale>
                <ng-template ganttScaleItem let-index="index">
                    <div fuiGanttScaleRow [index]="index">
                        @if (index === 0) {
                            <div fuiGanttListHeader>Task</div>
                            <div fuiGanttListHeader [column]="1">Start</div>
                            <div fuiGanttListHeader [column]="2">Length</div>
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
                        <div fuiGanttCell [column]="1" [exampleSpan]="task.id" part="start"></div>
                        <div fuiGanttCell [column]="2" [exampleSpan]="task.id" part="length"></div>
                        <div fuiGanttTimelineCell [attr.aria-label]="nameOf(task)">
                            <div fuiGanttBar [class]="barPalette">
                                @if (task.type === "task") {
                                    <div fuiGanttProgress></div>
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
        </div>
    `,
})
export default class GanttProjectPlan {
    protected readonly plan = PLAN;
    protected readonly features = FEATURES;
    protected readonly nameOf = nameOf;
    protected readonly barPalette = barPalette;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
