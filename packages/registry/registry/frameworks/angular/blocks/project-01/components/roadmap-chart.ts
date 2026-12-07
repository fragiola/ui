import { Component, computed, input, output } from "@angular/core";
import {
    type BarState,
    createGanttModel,
    type GanttDocumentInput,
    type GanttRootDirective,
    type GanttTask,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { criticalPath } from "@fragiola/gantt-angular/critical-path";
import { type DragPreviewState, drag } from "@fragiola/gantt-angular/drag";
import { linking } from "@fragiola/gantt-angular/linking";
import { scheduling } from "@fragiola/gantt-angular/scheduling";
import { selection } from "@fragiola/gantt-angular/selection";
import { zoom } from "@fragiola/gantt-angular/zoom";
import { Badge } from "#/atoms/badge";
import {
    dataOf,
    formatSpan,
    paletteOf,
    personOf,
    ZOOM_LEVELS,
} from "#/blocks/project-01/data";
import { cn } from "#/lib/cn";
import { AVATAR } from "#/ui/avatar";
import { GANTT } from "#/ui/gantt";

// The roadmap's chart: the phases (summaries), their tasks and milestones
// in the list, each task's owner beside its name while the block is wide,
// and the timeline, where a bar moves, resizes, sets its progress and links
// to another by pointer and keyboard. A bar wears its phase's palette, or
// `palette-danger` on the critical path.

/**
 * The roadmap's model, from a document: one task selected at a time, drag,
 * linking, the zoom (at `level`), scheduling (a task pushed later pushes
 * the ones after it) and, with `critical`, the critical path. The features
 * are fixed for a model's life: the critical path's toggle makes a new
 * model from the current document.
 */
export function createRoadmap(
    document: GanttDocumentInput,
    { critical, level }: { critical: boolean; level: number },
) {
    return createGanttModel(document, {
        features: [
            selection({ mode: "single" }),
            drag(),
            linking(),
            zoom({ levels: ZOOM_LEVELS, level }),
            scheduling(),
            ...(critical ? [criticalPath()] : []),
        ],
    });
}

export type Roadmap = ReturnType<typeof createRoadmap>;

/** What the Root's `(announce)` tells: a keyboard gesture's step. */
export type AnnounceEvent = Parameters<
    GanttRootDirective["announce"]["emit"]
>[0];

const nameOf = (task: GanttTask) => dataOf(task).name;

// A bar's palette: its phase's, unless the critical path (or a refused
// drop) paints it `palette-danger`.
const barPalette = (state: BarState) =>
    state.critical || state.refused ? undefined : paletteOf(state.task);

// Where a dragged bar would land, above it: its dates, or its progress.
const candidate = ({ preview }: DragPreviewState) =>
    preview.mode === "progress"
        ? `${Math.round((preview.progress ?? 0) * 100)}%`
        : formatSpan(preview.start, preview.end);

// React's children functions of the Scale, the Rows, the Links and the
// DragPreview are the Gantt's templates here. A component that renders the
// chart (`contents`).
@Component({
    selector: "[fuiRoadmapChart]",
    imports: [GANTT, AVATAR, Badge],
    host: { class: "contents" },
    template: `
        <div
            fuiGanttRoot
            [model]="model()"
            [columns]="columns()"
            [selected]="selected()"
            [attr.aria-label]="label()"
            [class]="rootClass()"
            (selectedChange)="selectedChange.emit($event)"
            (announce)="announce.emit($event)"
        >
            <div fuiGanttScale>
                <ng-template ganttScaleItem let-index="index">
                    <div fuiGanttScaleRow [index]="index">
                        @if (index === 0) {
                            <div fuiGanttListHeader>Task</div>
                            @if (!narrow()) {
                                <div fuiGanttListHeader [column]="1">Owner</div>
                            }
                        } @else {
                            <div fuiGanttListSpacer></div>
                        }
                        <ng-template ganttScaleRowItem let-cell>
                            <div fuiGanttScaleCell [cell]="cell">{{ scaleLabel(cell) }}</div>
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
                        @if (!narrow()) {
                            <div fuiGanttCell [column]="1">
                                @if (personOf(dataOf(task).assignee); as person) {
                                    <span fuiAvatarRoot aria-hidden="true" [class]="avatar">
                                        <span fuiAvatarFallback [class]="initials">{{ person.initials }}</span>
                                    </span>
                                    <span [class]="srOnly">{{ person.label }}</span>
                                }
                            </div>
                        }
                        <div fuiGanttTimelineCell [attr.aria-label]="nameOf(task)">
                            <div fuiGanttBar [class]="barPalette">
                                @if (task.type === "task") {
                                    <div fuiGanttProgress>
                                        <div fuiGanttProgressHandle></div>
                                    </div>
                                    <div fuiGanttResizeHandle edge="start"></div>
                                    <div fuiGanttResizeHandle edge="end"></div>
                                }
                                @if (task.type !== "summary") {
                                    <div fuiGanttLinkHandle end="start"></div>
                                    <div fuiGanttLinkHandle end="finish"></div>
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
                    <span fuiBadge variant="solid" [class]="candidateClass">{{ candidate(preview) }}</span>
                </ng-template>
            </div>
            <div fuiGanttLinkPreview></div>
        </div>
    `,
})
export class RoadmapChart {
    readonly model = input.required<Roadmap>();
    /** the list keeps only the task names, narrower */
    readonly narrow = input.required<boolean>();
    readonly selected = input.required<readonly string[]>();
    readonly label = input.required<string>();
    readonly selectedChange = output<readonly string[]>();
    readonly announce = output<AnnounceEvent>();

    protected readonly avatar = "size-6";
    protected readonly initials = "text-xs";
    protected readonly srOnly = "sr-only";
    protected readonly candidateClass =
        "absolute -top-1 start-0 -translate-y-full whitespace-nowrap";
    protected readonly nameOf = nameOf;
    protected readonly dataOf = dataOf;
    protected readonly personOf = personOf;
    protected readonly barPalette = barPalette;
    protected readonly candidate = candidate;
    protected readonly columns = computed(() => (this.narrow() ? 1 : 2));
    protected readonly rootClass = computed(() =>
        cn(
            "min-h-0 flex-1 [--gantt-column:--spacing(16)]",
            this.narrow() && "[--gantt-name:--spacing(44)]",
        ),
    );

    // A scale cell's label: its `Intl` parts, joined.
    protected scaleLabel(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
