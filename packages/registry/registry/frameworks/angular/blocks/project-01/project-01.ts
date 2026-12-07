import {
    Component,
    computed,
    ElementRef,
    effect,
    inject,
    input,
    signal,
    untracked,
} from "@angular/core";
import type { CommandEvent, GanttTask } from "@fragiola/gantt-angular";
import { LucideCircleCheck, LucidePlus, LucideRoute } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { DeleteTaskDialog } from "#/blocks/project-01/components/delete-task-dialog";
import {
    type AnnounceEvent,
    createRoadmap,
    type Roadmap,
    RoadmapChart,
} from "#/blocks/project-01/components/roadmap-chart";
import {
    type Predecessor,
    TaskDrawer,
} from "#/blocks/project-01/components/task-drawer";
import { injectNarrow } from "#/blocks/project-01/components/use-narrow";
import {
    addDays,
    dataOf,
    formatDay,
    formatSpan,
    fromIso,
    PHASES,
    type PhaseId,
    PROJECT,
    startingPlan,
    type TaskDraft,
    today,
    toIso,
    ZOOMS,
    type Zoom,
} from "#/blocks/project-01/data";
import { cn } from "#/lib/cn";
import { SEGMENTED_CONTROL } from "#/ui/segmented-control";
import { createToastManager, TOAST, type ToastData } from "#/ui/toast";
import { Toggle } from "#/ui/toggle";

// Project 01 — a project's roadmap on the Gantt chart: four phases of
// tasks and milestones, linked, with their owners and progress. Bars move,
// resize, set their progress and link to one another by pointer and
// keyboard (Space on a bar's cell holds it, the arrows move it, Enter drops
// it; Enter on a bar starts a link); a task pushed later pushes the tasks
// that wait for it. The header zooms the timeline (a day, a week or a month
// per cell), shows or hides the critical path and adds a task. Selecting a
// task (a press, or Space on its name) opens its details in a drawer:
// name, owner, dates, progress and the tasks it waits for; saving updates
// the chart, deleting asks first. Every step is said in the status line or
// a toast. Narrower than 40rem (the block's own width) the list keeps only
// the task names.
//
// A component on the consumer's element (`<div fuiProject01>`), the block's
// root; its one input is `class`, the palette channel
// (`palette-surface-blue`). The block's toasts are its own queue, given to
// its Provider (React's ProjectRoadmap sits inside the Provider and reads
// it with `useToastManager`; here the root is that component).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the title's id, per block. */
let ids = 0;

const nameIn = (model: Roadmap, taskId: string | undefined) =>
    dataOf(taskId ? model.get("task-by", { id: taskId }) : undefined).name;

// What a gesture committed, in the roadmap's words.
function said(model: Roadmap, event: CommandEvent): string | undefined {
    if (event.transient) return undefined;
    const payload = event.payload as { taskId?: string };
    const name = nameIn(model, payload.taskId);
    const task = payload.taskId
        ? model.get("task-by", { id: payload.taskId })
        : undefined;
    if (event.command === "task.move" || event.command === "task.resize") {
        // The other tasks whose dates the commit changed: scheduling's.
        const starts = new Map(
            event.before.tasks.map((other) => [other.id, other.start]),
        );
        const moved = event.after.tasks.filter(
            (other) =>
                other.type !== "summary" &&
                other.id !== payload.taskId &&
                starts.get(other.id) !== other.start,
        ).length;
        const span = task?.start ? formatSpan(task.start, task.end) : "";
        return `${name}: ${span}.${moved > 0 ? ` ${moved} ${moved === 1 ? "task" : "tasks"} after it moved too.` : ""}`;
    }
    if (event.command === "task.set-progress") {
        return `${name} is ${Math.round((task?.progress ?? 0) * 100)}% done.`;
    }
    if (event.command === "link.add") {
        const { link } = event.payload as {
            link: { fromTaskId: string; toTaskId: string };
        };
        return `${nameIn(model, link.toTaskId)} now waits for ${nameIn(model, link.fromTaskId)}.`;
    }
    return undefined;
}

@Component({
    selector: "[fuiProject01]",
    imports: [
        LucidePlus,
        LucideRoute,
        CLICKABLE,
        TEXT,
        SEGMENTED_CONTROL,
        TOAST,
        Toggle,
        DeleteTaskDialog,
        RoadmapChart,
        TaskDrawer,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <header [class]="header">
                <div [class]="intro">
                    <h1 #title fuiTextHeading [id]="titleId" tabindex="-1" [class]="titleClass">{{ project }}</h1>
                    <p [class]="secondary">{{ summary() }}</p>
                </div>
                <div [class]="tools">
                    <div fuiSegmentedControlRoot aria-label="Zoom" [value]="zoom()" (valueChange)="zoomTo($event)">
                        @for (level of zooms; track level) {
                            <button fuiSegmentedControlItem [value]="level">
                                <span fuiSegmentedControlItemText [class]="capitalize">{{ level }}</span>
                            </button>
                        }
                    </div>
                    <button fuiToggle variant="outline" [pressed]="critical()" (pressedChange)="showCritical($event)">
                        <svg lucideRoute aria-hidden="true"></svg>
                        Critical path
                    </button>
                    <button fuiClickableButton [class]="neutral" (click)="add()">
                        <svg lucidePlus aria-hidden="true"></svg>
                        Add task
                    </button>
                </div>
            </header>
            <section [attr.aria-labelledby]="titleId" [class]="body">
                <div
                    fuiRoadmapChart
                    [model]="model()"
                    [narrow]="narrow()"
                    [selected]="selected()"
                    [label]="project + ' roadmap'"
                    (selectedChange)="selectedChange($event)"
                    (announce)="announce($event)"
                ></div>
                <p role="status" [class]="status">{{ message() }}</p>
            </section>
            <div
                fuiTaskDrawer
                [open]="drawerOpen()"
                [task]="editing()"
                [predecessors]="predecessors()"
                [start]="start()"
                [anchor]="host"
                (openChange)="drawerChange($event)"
                (save)="save($event)"
                (delete)="askDelete()"
            ></div>
            <div
                fuiDeleteTaskDialog
                [open]="confirmOpen()"
                [name]="editingName()"
                [finalFocus]="title"
                (openChange)="confirmOpen.set($event)"
                (confirm)="remove()"
            ></div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Project01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-palette-line px-4 py-3";
    protected readonly intro = "flex min-w-0 flex-1 flex-col";
    protected readonly titleClass = "text-lg outline-none";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly tools = "flex flex-wrap items-center gap-2";
    protected readonly capitalize = "capitalize";
    protected readonly neutral = "palette-neutral";
    protected readonly body = "flex min-h-0 flex-1 flex-col gap-2 p-4";
    protected readonly status = "min-h-5 text-sm text-palette-accent/85";

    protected readonly project = PROJECT;
    protected readonly zooms = ZOOMS;
    /** the block's root, to read the reading direction from */
    protected readonly host =
        inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>;
    // each toast's data satisfies ToastData.
    protected readonly toasts = createToastManager();
    protected readonly titleId = `project-01-title-${ids++}`;
    protected readonly narrow = injectNarrow(640);
    protected readonly critical = signal(true);
    protected readonly model = signal<Roadmap>(
        createRoadmap(startingPlan(), { critical: true, level: 1 }),
    );
    /** bumped on every commit of the model: its state is read again */
    private readonly commits = signal(0);
    protected readonly message = signal("");
    protected readonly selected = signal<readonly string[]>([]);
    // The drawer: the task edited (`null` adds one), its starting draft and
    // the tasks it waits for, kept while it closes.
    protected readonly drawerOpen = signal(false);
    protected readonly editing = signal<GanttTask | null>(null);
    protected readonly start = signal<TaskDraft>(newDraft());
    protected readonly predecessors = signal<readonly Predecessor[]>([]);
    protected readonly confirmOpen = signal(false);

    // The model's state, read again after every commit.
    private readonly state = computed(() => {
        this.commits();
        return this.model().state;
    });
    protected readonly zoom = computed<Zoom>(() => {
        this.commits();
        return ZOOMS[this.model().get("zoom-level").level] ?? "week";
    });
    protected readonly summary = computed(() => {
        const all = this.state().tasks;
        const tasks = all.filter((task) => task.type === "task");
        const done = tasks.filter((task) => (task.progress ?? 0) >= 1).length;
        const goLive = all.find((task) => task.id === "go-live")?.start;
        return `${tasks.length} tasks, ${done} done${goLive ? `, going live ${formatDay(goLive)}` : ""}`;
    });
    protected readonly editingName = computed(() => {
        const editing = this.editing();
        return editing ? dataOf(editing).name : "";
    });

    constructor() {
        // A gesture by pointer or keyboard ends in a commit: said in the
        // status line.
        effect((onCleanup) => {
            const model = this.model();
            untracked(() => {
                onCleanup(
                    model.subscribe((event) => {
                        this.commits.update((count) => count + 1);
                        const text = said(model, event);
                        if (text) this.message.set(text);
                    }),
                );
                // what the chart committed before this listener
                this.commits.update((count) => count + 1);
            });
        });
    }

    private notify(title: string, description: string): void {
        this.toasts.add({
            title,
            description,
            data: {
                icon: LucideCircleCheck,
                palette: "palette-green",
            } satisfies ToastData,
        });
    }

    // A keyboard gesture's steps; its drop is a commit, said above.
    protected announce(event: AnnounceEvent): void {
        const name = nameIn(this.model(), event.taskId);
        if (event.kind === "grab")
            this.message.set(
                `${name} grabbed. Left and Right move it a day, Shift with them moves its end, Enter drops it, Escape puts it back.`,
            );
        else if (event.kind === "move" && event.start)
            this.message.set(`${name}, ${formatSpan(event.start, event.end)}.`);
        else if (event.kind === "cancel") this.message.set(`${name} put back.`);
    }

    protected zoomTo(value: unknown): void {
        const level = ZOOMS.indexOf(value as Zoom);
        if (level < 0) return;
        this.model().run("zoom.set", { level });
        this.message.set(`A ${value} per column.`);
    }

    protected selectedChange(ids: readonly string[]): void {
        this.selected.set(ids);
        const task = ids[0]
            ? this.model().get("task-by", { id: ids[0] })
            : undefined;
        if (task) this.open(task);
    }

    protected add(): void {
        this.selected.set([]);
        this.open(null);
    }

    private open(task: GanttTask | null): void {
        this.editing.set(task);
        if (task) {
            const model = this.model();
            const links = model
                .get("task-links-by", { taskId: task.id })
                .filter((link) => link.toTaskId === task.id)
                .map((link) => ({
                    linkId: link.id,
                    name: nameIn(model, link.fromTaskId),
                }));
            this.predecessors.set(links);
            this.start.set(draftOf(task, links));
        } else {
            this.predecessors.set([]);
            this.start.set(newDraft());
        }
        this.drawerOpen.set(true);
    }

    private close(): void {
        this.drawerOpen.set(false);
        this.selected.set([]);
    }

    protected drawerChange(open: boolean): void {
        if (!open) this.close();
    }

    protected askDelete(): void {
        this.close();
        this.confirmOpen.set(true);
    }

    protected save(draft: TaskDraft): void {
        const editing = this.editing();
        const model = this.model();
        const data = {
            ...dataOf(editing ?? undefined),
            name: draft.name,
            ...(draft.assignee ? { assignee: draft.assignee } : {}),
        };
        if (!draft.assignee) delete data.assignee;
        const dates = draft.range && {
            start: toIso(draft.range.start),
            end: addDays(toIso(draft.range.end), 1),
        };
        if (!editing) {
            const result = model.run("task.add", {
                task: {
                    type: "task",
                    start: dates?.start ?? today(),
                    end: dates?.end ?? addDays(today(), 5),
                    progress: draft.progress / 100,
                    data,
                },
                to: { parentId: draft.phase },
            });
            if (!result.ok) {
                this.message.set(
                    `The task was not added: ${result.error.message}`,
                );
                return;
            }
            this.close();
            this.message.set(
                `${draft.name} added to ${PHASES.find((phase) => phase.id === draft.phase)?.name}.`,
            );
            this.notify("Task added", `${draft.name} is on the roadmap.`);
            return;
        }
        const taskId = editing.id;
        const commands: { command: string; payload: unknown }[] = [
            { command: "task.set-data", payload: { taskId, data } },
        ];
        if (editing.type === "task" && dates) {
            commands.push(
                {
                    command: "task.update",
                    payload: { taskId, fields: dates },
                },
                {
                    command: "task.set-progress",
                    payload: { taskId, progress: draft.progress / 100 },
                },
            );
        }
        if (editing.type === "milestone" && dates) {
            commands.push({
                command: "task.update",
                payload: { taskId, fields: { start: dates.start } },
            });
        }
        for (const link of this.predecessors()) {
            if (!draft.links.includes(link.linkId)) {
                commands.push({
                    command: "link.remove",
                    payload: { linkId: link.linkId },
                });
            }
        }
        const result = model.run("batch", { commands });
        if (!result.ok) {
            this.message.set(
                `The changes were not saved: ${result.error.message}`,
            );
            return;
        }
        this.close();
        this.message.set(`${draft.name} saved.`);
        this.notify("Task updated", `${draft.name}’s details were saved.`);
    }

    protected remove(): void {
        const editing = this.editing();
        if (!editing) return;
        const name = dataOf(editing).name;
        this.model().run("task.remove", { taskId: editing.id });
        this.confirmOpen.set(false);
        this.message.set(`${name} deleted.`);
        this.notify("Task deleted", `${name} and its links left the roadmap.`);
    }

    protected showCritical(on: boolean): void {
        // The features are fixed for a model's life: a new model, from the
        // chart's document, at the same zoom. The engine keeps the scroll.
        const model = this.model();
        const next = createRoadmap(model.get("gantt-json"), {
            critical: on,
            level: model.get("zoom-level").level,
        });
        this.model.set(next);
        this.critical.set(on);
        this.message.set(
            on
                ? "Critical path shown: the marked tasks and links set the go-live date."
                : "Critical path hidden.",
        );
    }
}

// A new task: today, for a week, in the Build phase.
function newDraft(): TaskDraft {
    const first = today();
    return {
        name: "",
        assignee: null,
        range: { start: fromIso(first), end: fromIso(addDays(first, 4)) },
        progress: 0,
        phase: "build",
        links: [],
    };
}

// A task's draft: its end is exclusive in the chart, inclusive in the
// picker.
function draftOf(task: GanttTask, links: readonly Predecessor[]): TaskDraft {
    const { name, assignee } = dataOf(task);
    return {
        name,
        assignee: assignee ?? null,
        range: task.start
            ? {
                  start: fromIso(task.start),
                  end: fromIso(task.end ? addDays(task.end, -1) : task.start),
              }
            : null,
        progress: Math.round((task.progress ?? 0) * 100),
        phase: (task.parentId ?? "build") as PhaseId,
        links: links.map((link) => link.linkId),
    };
}
