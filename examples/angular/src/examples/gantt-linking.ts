import { Component, computed, DestroyRef, inject, signal } from "@angular/core";
import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type LinkType,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { linking } from "@fragiola/gantt-angular/linking";
import { GANTT } from "#/components/ui/gantt";

// Linking tasks: linking() takes a press on a LinkHandle (the ring past
// either end of a bar, shown while its row is hovered) and draws the
// LinkPreview to the pointer; released on another bar's end, it adds a
// link of the type the two ends make (finish to start, start to start, …).
// The preview turns danger where the model refuses the link (a cycle, the
// same task). By keyboard, Enter on a bar's cell starts a link from its
// finish. A press on a link picks it (the Root's linkClick; the app marks
// it `selected`, which the Link styles); Delete removes it through the
// model's `link.remove`.

const FEATURES = [linking()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "copy",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-04",
            data: { name: "Copy" },
        },
        {
            id: "layout",
            type: "task",
            start: "2026-12-02",
            end: "2026-12-07",
            data: { name: "Layout" },
        },
        {
            id: "images",
            type: "task",
            start: "2026-12-07",
            end: "2026-12-10",
            data: { name: "Images" },
        },
        {
            id: "proof",
            type: "task",
            start: "2026-12-10",
            end: "2026-12-12",
            data: { name: "Proofreading" },
        },
        {
            id: "print",
            type: "milestone",
            start: "2026-12-14",
            data: { name: "To print" },
        },
    ],
    links: [
        {
            id: "copy-layout",
            fromTaskId: "copy",
            toTaskId: "layout",
            type: "start-to-start",
        },
        {
            id: "layout-images",
            fromTaskId: "layout",
            toTaskId: "images",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2026-12-20" },
        cellWidth: 28,
    },
};

const TYPES: Record<LinkType, string> = {
    "finish-to-start": "finish to start",
    "start-to-start": "start to start",
    "finish-to-finish": "finish to finish",
    "start-to-finish": "start to finish",
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

@Component({
    selector: "example-gantt-linking",
    imports: [GANTT],
    template: `
        <div class="flex w-full flex-col gap-2">
            <div
                fuiGanttRoot
                [model]="model"
                aria-label="Brochure"
                class="h-64"
                (linkClick)="picked.set($event.linkId)"
                (keydown)="onKeyDown($event)"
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
                                    <div fuiGanttLinkHandle end="start"></div>
                                    <div fuiGanttLinkHandle end="finish"></div>
                                </div>
                            </div>
                        </div>
                    </ng-template>
                </div>
                <svg fuiGanttLinks>
                    <ng-template ganttLinksItem let-linkId>
                        <svg:g fuiGanttLink [linkId]="linkId" [selected]="linkId === picked()" />
                    </ng-template>
                </svg>
                <div fuiGanttLinkPreview></div>
            </div>
            <p role="status" class="text-sm text-palette-accent/85">{{ status() }}</p>
        </div>
    `,
})
export default class GanttLinking {
    protected readonly model = createGanttModel(PLAN, { features: FEATURES });
    protected readonly nameOf = nameOf;
    protected readonly picked = signal<string | null>(null);
    private readonly links = signal(this.model.state.links);
    protected readonly status = computed(() => {
        const picked = this.picked();
        return picked
            ? `${this.describe(picked)} — Delete removes it.`
            : `${this.links().length} links. Draw one from a ring past a bar's end.`;
    });

    constructor() {
        const model = this.model;
        inject(DestroyRef).onDestroy(
            model.subscribe(() => this.links.set(model.state.links)),
        );
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const picked = this.picked();
        if (event.key !== "Delete" || !picked) return;
        this.model.run("link.remove", { linkId: picked });
        this.picked.set(null);
    }

    private describe(linkId: string): string {
        const found = this.links().find((l) => l.id === linkId);
        if (!found) return "";
        const from = this.model.get("task-by", { id: found.fromTaskId });
        const to = this.model.get("task-by", { id: found.toTaskId });
        return `${from ? nameOf(from) : ""} → ${to ? nameOf(to) : ""}, ${TYPES[found.type]}`;
    }

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
