"use client";

import type {
    CommandEvent,
    EngineEvent,
    GanttTask,
} from "@fragiola/gantt-react";
import { CircleCheckIcon, PlusIcon, RouteIcon } from "lucide-react";
import {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { DeleteTaskDialog } from "#/blocks/project-01/components/delete-task-dialog";
import {
    createRoadmap,
    type Roadmap,
    RoadmapChart,
} from "#/blocks/project-01/components/roadmap-chart";
import {
    type Predecessor,
    TaskDrawer,
} from "#/blocks/project-01/components/task-drawer";
import { useNarrow } from "#/blocks/project-01/components/use-narrow";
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
import { SegmentedControl } from "#/ui/segmented-control";
import { Toast, type ToastData } from "#/ui/toast";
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
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Project01({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <ProjectRoadmap className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

// The model's state, read again after every commit.
function useRoadmapState(model: Roadmap) {
    return useSyncExternalStore(
        useCallback((listener) => model.subscribe(listener), [model]),
        () => model.state,
        () => model.state,
    );
}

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

function ProjectRoadmap({ className }: { className?: string | undefined }) {
    const toasts = Toast.useToastManager<ToastData>();
    const titleId = useId();
    const title = useRef<HTMLHeadingElement>(null);
    const [root, narrow] = useNarrow<HTMLDivElement>(640);
    const [critical, setCritical] = useState(true);
    const [model, setModel] = useState(() =>
        createRoadmap(startingPlan(), { critical: true, level: 1 }),
    );
    const state = useRoadmapState(model);
    const [message, setMessage] = useState("");
    const [selected, setSelected] = useState<readonly string[]>([]);
    // The drawer: the task edited (`null` adds one), its starting draft and
    // the tasks it waits for, kept while it closes.
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editing, setEditing] = useState<GanttTask | null>(null);
    const [start, setStart] = useState<TaskDraft>(() => newDraft());
    const [predecessors, setPredecessors] = useState<readonly Predecessor[]>(
        [],
    );
    const [confirmOpen, setConfirmOpen] = useState(false);

    // A gesture by pointer or keyboard ends in a commit: said in the
    // status line.
    useEffect(
        () =>
            model.subscribe((event) => {
                const text = said(model, event);
                if (text) setMessage(text);
            }),
        [model],
    );

    const zoom = ZOOMS[model.get("zoom-level").level] ?? "week";
    const tasks = state.tasks.filter((task) => task.type === "task");
    const done = tasks.filter((task) => (task.progress ?? 0) >= 1).length;
    const goLive = state.tasks.find((task) => task.id === "go-live")?.start;

    const notify = (heading: string, description: string) =>
        toasts.add({
            title: heading,
            description,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });

    // A keyboard gesture's steps; its drop is a commit, said above.
    const announce = (event: Extract<EngineEvent, { type: "announce" }>) => {
        const name = nameIn(model, event.taskId);
        if (event.kind === "grab")
            setMessage(
                `${name} grabbed. Left and Right move it a day, Shift with them moves its end, Enter drops it, Escape puts it back.`,
            );
        else if (event.kind === "move" && event.start)
            setMessage(`${name}, ${formatSpan(event.start, event.end)}.`);
        else if (event.kind === "cancel") setMessage(`${name} put back.`);
    };

    const open = (task: GanttTask | null) => {
        setEditing(task);
        if (task) {
            const links = model
                .get("task-links-by", { taskId: task.id })
                .filter((link) => link.toTaskId === task.id)
                .map((link) => ({
                    linkId: link.id,
                    name: nameIn(model, link.fromTaskId),
                }));
            setPredecessors(links);
            setStart(draftOf(task, links));
        } else {
            setPredecessors([]);
            setStart(newDraft());
        }
        setDrawerOpen(true);
    };

    const close = () => {
        setDrawerOpen(false);
        setSelected([]);
    };

    function save(draft: TaskDraft) {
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
                setMessage(`The task was not added: ${result.error.message}`);
                return;
            }
            close();
            setMessage(
                `${draft.name} added to ${PHASES.find((phase) => phase.id === draft.phase)?.name}.`,
            );
            notify("Task added", `${draft.name} is on the roadmap.`);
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
        for (const link of predecessors) {
            if (!draft.links.includes(link.linkId)) {
                commands.push({
                    command: "link.remove",
                    payload: { linkId: link.linkId },
                });
            }
        }
        const result = model.run("batch", { commands });
        if (!result.ok) {
            setMessage(`The changes were not saved: ${result.error.message}`);
            return;
        }
        close();
        setMessage(`${draft.name} saved.`);
        notify("Task updated", `${draft.name}’s details were saved.`);
    }

    function remove() {
        if (!editing) return;
        const name = dataOf(editing).name;
        model.run("task.remove", { taskId: editing.id });
        setConfirmOpen(false);
        setMessage(`${name} deleted.`);
        notify("Task deleted", `${name} and its links left the roadmap.`);
    }

    function showCritical(on: boolean) {
        // The features are fixed for a model's life: a new model, from the
        // chart's document, at the same zoom. The engine keeps the scroll.
        const next = createRoadmap(model.get("gantt-json"), {
            critical: on,
            level: model.get("zoom-level").level,
        });
        setModel(next);
        setCritical(on);
        setMessage(
            on
                ? "Critical path shown: the marked tasks and links set the go-live date."
                : "Critical path hidden.",
        );
    }

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-palette-line px-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col">
                    <Text.Heading
                        id={titleId}
                        ref={title}
                        tabIndex={-1}
                        className="text-lg outline-none"
                    >
                        {PROJECT}
                    </Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        {tasks.length} tasks, {done} done
                        {goLive ? `, going live ${formatDay(goLive)}` : ""}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <SegmentedControl.Root
                        aria-label="Zoom"
                        value={zoom}
                        onValueChange={(value) => {
                            const level = ZOOMS.indexOf(value as Zoom);
                            if (level < 0) return;
                            model.run("zoom.set", { level });
                            setMessage(`A ${value} per column.`);
                        }}
                    >
                        {ZOOMS.map((level) => (
                            <SegmentedControl.Item key={level} value={level}>
                                <SegmentedControl.ItemText className="capitalize">
                                    {level}
                                </SegmentedControl.ItemText>
                            </SegmentedControl.Item>
                        ))}
                    </SegmentedControl.Root>
                    <Toggle
                        variant="outline"
                        pressed={critical}
                        onPressedChange={showCritical}
                    >
                        <RouteIcon aria-hidden="true" />
                        Critical path
                    </Toggle>
                    <Clickable.Button
                        className="palette-neutral"
                        onClick={() => {
                            setSelected([]);
                            open(null);
                        }}
                    >
                        <PlusIcon aria-hidden="true" />
                        Add task
                    </Clickable.Button>
                </div>
            </header>
            <section
                aria-labelledby={titleId}
                className="flex min-h-0 flex-1 flex-col gap-2 p-4"
            >
                <RoadmapChart
                    model={model}
                    narrow={narrow}
                    selected={selected}
                    onSelectedChange={(ids) => {
                        setSelected(ids);
                        const task = ids[0]
                            ? model.get("task-by", { id: ids[0] })
                            : undefined;
                        if (task) open(task);
                    }}
                    onAnnounce={announce}
                    label={`${PROJECT} roadmap`}
                />
                <p
                    role="status"
                    className="min-h-5 text-sm text-palette-accent/85"
                >
                    {message}
                </p>
            </section>
            <TaskDrawer
                open={drawerOpen}
                task={editing}
                predecessors={predecessors}
                start={start}
                anchor={root}
                onOpenChange={(next) => {
                    if (!next) close();
                }}
                onSave={save}
                onDelete={() => {
                    close();
                    setConfirmOpen(true);
                }}
            />
            <DeleteTaskDialog
                open={confirmOpen}
                name={editing ? dataOf(editing).name : ""}
                onOpenChange={setConfirmOpen}
                onConfirm={remove}
                finalFocus={title}
            />
        </div>
    );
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
