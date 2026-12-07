import { Component } from "@angular/core";
import type {
    GanttDocumentInput,
    GanttTask,
    ScaleCell,
} from "@fragiola/gantt-angular";
import { reorder } from "@fragiola/gantt-angular/reorder";
import { GANTT } from "#/components/ui/gantt";

// Reordering rows: reorder() moves a task with its whole branch. Drag a
// row by its list cell: the DropIndicator draws a line before or after the
// row it would land at, or a box around a summary it would go inside, and
// turns danger where the move is refused (into its own branch). By
// keyboard, Alt and Up or Down move the focused row among its siblings,
// Alt and Right or Left indent and outdent it.

const FEATURES = [reorder()] as const;

const task = (
    id: string,
    name: string,
    parentId: string,
    start: string,
    end: string,
) => ({ id, parentId, type: "task" as const, start, end, data: { name } });

const BACKLOG: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "now", type: "summary", data: { name: "This sprint" } },
        task("login", "Sign-in page", "now", "2026-12-01", "2026-12-04"),
        task("reset", "Password reset", "now", "2026-12-03", "2026-12-08"),
        task("audit", "Audit log", "now", "2026-12-07", "2026-12-11"),
        { id: "next", type: "summary", data: { name: "Next sprint" } },
        task("export", "CSV export", "next", "2026-12-14", "2026-12-17"),
        task("billing", "Billing page", "next", "2026-12-15", "2026-12-22"),
        { id: "later", type: "summary", data: { name: "Later" } },
        task("themes", "Custom themes", "later", "2026-12-28", "2027-01-04"),
    ],
    links: [],
    settings: {
        range: { start: "2026-11-29", end: "2027-01-10" },
        cellWidth: 28,
    },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-reorder",
    imports: [GANTT],
    template: `
        <div fuiGanttRoot [defaultDocument]="backlog" [features]="features" aria-label="Backlog" class="h-96">
            <div fuiGanttScale>
                <ng-template ganttScaleItem let-index="index">
                    <div fuiGanttScaleRow [index]="index">
                        @if (index === 0) {
                            <div fuiGanttListHeader>Item</div>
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
                        <div fuiGanttCell class="cursor-grab">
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
            <div fuiGanttDropIndicator></div>
        </div>
    `,
})
export default class GanttReorder {
    protected readonly backlog = BACKLOG;
    protected readonly features = FEATURES;
    protected readonly nameOf = nameOf;

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
