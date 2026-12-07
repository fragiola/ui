import { Component } from "@angular/core";
import type {
    GanttDocumentInput,
    GanttTask,
    ScaleCell,
} from "@fragiola/gantt-angular";
import { GANTT } from "#/components/ui/gantt";

// A large plan: 100 phases of 49 tasks, 5,000 rows and as many links, built
// in code. Only the rows, the scale cells and the links in view are
// rendered, so scrolling either way stays smooth; the row height follows
// the design's density (the styled Root keeps it on the spacing scale), so
// the window is exact at any density.

const PHASES = 100;
const PER_PHASE = 49;

function addDays(date: string, days: number): string {
    const [y, m, d] = date.split("-").map(Number) as [number, number, number];
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function largePlan(): GanttDocumentInput {
    const tasks: GanttDocumentInput["tasks"][number][] = [];
    const links: NonNullable<GanttDocumentInput["links"]>[number][] = [];
    let previous: string | undefined;
    for (let p = 0; p < PHASES; p++) {
        tasks.push({
            id: `phase-${p}`,
            type: "summary",
            data: { name: `Phase ${p + 1}` },
        });
        for (let i = 0; i < PER_PHASE; i++) {
            const n = p * PER_PHASE + i;
            const id = `task-${n}`;
            const start = addDays("2026-12-01", Math.floor(n / 6) % 300);
            tasks.push({
                id,
                parentId: `phase-${p}`,
                type: "task",
                start,
                end: addDays(start, 2 + (n % 5)),
                progress: (n % 10) / 10,
                data: { name: `Task ${n + 1}` },
            });
            if (previous)
                links.push({
                    id: `${previous}-${id}`,
                    fromTaskId: previous,
                    toTaskId: id,
                    type: "finish-to-start",
                });
            previous = id;
        }
    }
    return {
        version: 1,
        tasks,
        links,
        settings: {
            range: { start: "2026-11-29", end: "2027-10-10" },
            cellWidth: 24,
        },
    };
}

const PLAN = largePlan();

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-large",
    imports: [GANTT],
    template: `
        <div fuiGanttRoot [defaultDocument]="plan" aria-label="Five thousand tasks" class="h-120">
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
export default class GanttLarge {
    protected readonly plan = PLAN;
    protected readonly nameOf = nameOf;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
