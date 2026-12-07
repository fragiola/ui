import {
    Component,
    computed,
    effect,
    input,
    output,
    untracked,
    viewChild,
} from "@angular/core";
import {
    type GanttDocument,
    type GanttDocumentInput,
    GanttLinksItemDirective,
    type GanttRef,
    GanttRootDirective as GanttRootPrimitive,
    GanttRowsItemDirective,
    GanttScaleItemDirective,
    GanttScaleRowItemDirective,
    type GanttTask,
    type ScaleCell,
} from "@fragiola/gantt-angular";
import { drag } from "@fragiola/gantt-angular/drag";
import { linking } from "@fragiola/gantt-angular/linking";
import { selection } from "@fragiola/gantt-angular/selection";
import {
    GanttDragPreview,
    GanttProgressHandle,
    GanttResizeHandle,
} from "../features/bar-drag";
import { GanttLinkHandle, GanttLinkPreview } from "../features/linking";
import { GanttListHeader, GanttListSpacer, GanttTaskName } from "../layout";
import {
    type ClassValue,
    GanttBar,
    GanttCell,
    GanttLink,
    GanttLinks,
    GanttProgress,
    GanttRoot,
    GanttRow,
    GanttRows,
    GanttScale,
    GanttScaleCell,
    GanttScaleRow,
    GanttTimelineCell,
    GanttToggle,
} from "../parts";

// Gantt.Template.Simple — a whole Gantt chart in one element, from its
// document, in Angular (React's: ui/gantt/templates/simple.tsx, which says
// what it draws and why):
//
//   readonly plan: GanttDocumentInput = { version: 1, tasks: [...], links: [...] };
//   <div fuiGanttTemplateSimple [defaultDocument]="plan" aria-label="Plan"></div>
//
// The scale above the rows: the task list of one column (each task's name,
// a summary's toggle, indented by level) beside the timeline (each task's
// bar with its progress, a summary's and a milestone's own shape), and the
// links between them. A bar moves and resizes by pointer and keyboard, its
// progress has a handle, a link is drawn from either end of a bar, and a
// press selects a task. Its features: selection, drag and linking. It is
// assembled from the GANTT parts and nothing else: a chart that outgrows it
// copies this file and edits the parts.
//
// The model: the Root makes it from `defaultDocument`, read once;
// `[(selected)]`, `[ganttRef]`, `(taskClick)`, `(linkClick)` and
// `(announce)` are forwarded. `(documentChange)` receives the document
// after every change (to save it); `taskName` names a task (its
// `data.name`, else its id) and `listLabel` heads the list ("Task").
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance inputs: a bar's palette is the parts' class, in a copy
//    of this file.
// 3. One `class`, on the Root; the inputs stay flat and few. Its host is
//    `display: contents`, the Root inside it the chart (named by the
//    template's `aria-label`).

const FEATURES = [selection(), drag(), linking()] as const;

// A task's `data.name` when it is text, else its id.
function nameOf(task: GanttTask): string {
    const data = task.data as { name?: unknown } | undefined;
    return typeof data?.name === "string" ? data.name : task.id;
}

@Component({
    selector: "[fuiGanttTemplateSimple]",
    imports: [
        GanttRoot,
        GanttScale,
        GanttScaleItemDirective,
        GanttScaleRow,
        GanttScaleRowItemDirective,
        GanttScaleCell,
        GanttListHeader,
        GanttListSpacer,
        GanttRows,
        GanttRowsItemDirective,
        GanttRow,
        GanttCell,
        GanttToggle,
        GanttTaskName,
        GanttTimelineCell,
        GanttBar,
        GanttProgress,
        GanttProgressHandle,
        GanttResizeHandle,
        GanttLinkHandle,
        GanttLinks,
        GanttLinksItemDirective,
        GanttLink,
        GanttDragPreview,
        GanttLinkPreview,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div
            fuiGanttRoot
            [defaultDocument]="defaultDocument()"
            [features]="features"
            [ganttRef]="ganttRef()"
            [selected]="selected()"
            (selectedChange)="selectedChange.emit($event)"
            (taskClick)="taskClick.emit($event)"
            (linkClick)="linkClick.emit($event)"
            (announce)="announce.emit($event)"
            [attr.aria-label]="ariaLabel()"
            [class]="userClass()"
        >
            <div fuiGanttScale>
                <ng-template ganttScaleItem let-index="index">
                    <div fuiGanttScaleRow [index]="index">
                        @if (index === 0) {
                            <div fuiGanttListHeader>{{ listLabel() }}</div>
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
                            <span fuiGanttTaskName>{{ name()(task) }}</span>
                        </div>
                        <div fuiGanttTimelineCell [attr.aria-label]="name()(task)">
                            <div fuiGanttBar>
                                @if (task.type === "task") {
                                    <div fuiGanttProgress>
                                        <div fuiGanttProgressHandle></div>
                                    </div>
                                    <div fuiGanttResizeHandle edge="start"></div>
                                    <div fuiGanttResizeHandle edge="end"></div>
                                }
                                <div fuiGanttLinkHandle end="start"></div>
                                <div fuiGanttLinkHandle end="finish"></div>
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
            <div fuiGanttLinkPreview></div>
        </div>
    `,
})
export class GanttTemplateSimple {
    /** the document the model is made from (read once) */
    readonly defaultDocument = input<GanttDocumentInput>();
    /** the selected task ids (`[(selected)]`) */
    readonly selected = input<readonly string[] | undefined>(undefined);
    /** access to the model and the engine from outside (`injectGanttRef`) */
    readonly ganttRef = input<GanttRef | undefined>(undefined);
    /** the list's header (default "Task") */
    readonly listLabel = input("Task");
    /** a task's name in the list and the timeline cell's label (default its `data.name`, else its id) */
    readonly taskName = input<((task: GanttTask) => string) | undefined>(
        undefined,
    );
    /** the chart's name */
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly userClass = input<ClassValue>("", { alias: "class" });

    /** the selected task ids, after every change */
    readonly selectedChange = output<readonly string[]>();
    /** the document after every change, to save it */
    readonly documentChange = output<GanttDocument>();
    readonly taskClick =
        output<Parameters<GanttRootPrimitive["taskClick"]["emit"]>[0]>();
    readonly linkClick =
        output<Parameters<GanttRootPrimitive["linkClick"]["emit"]>[0]>();
    readonly announce =
        output<Parameters<GanttRootPrimitive["announce"]["emit"]>[0]>();

    protected readonly features = FEATURES;
    protected readonly name = computed(() => this.taskName() ?? nameOf);
    private readonly root = viewChild.required(GanttRoot, {
        read: GanttRootPrimitive,
    });

    constructor() {
        // the document after every commit, to the app (once the Root is
        // rendered: its inputs are set, so it has made its model)
        effect((onCleanup) => {
            const root = this.root();
            if (!root.context.rendered()) return;
            const model = root.model();
            untracked(() =>
                onCleanup(
                    model.subscribe(() =>
                        this.documentChange.emit(
                            model.get("gantt-json") as GanttDocument,
                        ),
                    ),
                ),
            );
        });
    }

    // A scale cell's label: its `Intl` parts, joined.
    protected label(cell: ScaleCell): string {
        return cell.parts.map((part) => part.value).join("");
    }
}
