<script setup lang="ts">
import type { CommandEvent, EngineEvent, GanttTask } from "@fragiola/gantt-vue";
import { CircleCheckIcon, PlusIcon, RouteIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    type HTMLAttributes,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import DeleteTaskDialog from "#/blocks/project-01/components/delete-task-dialog.vue";
import { createRoadmap, type Roadmap } from "#/blocks/project-01/components/roadmap";
import RoadmapChart from "#/blocks/project-01/components/roadmap-chart.vue";
import TaskDrawer, { type Predecessor } from "#/blocks/project-01/components/task-drawer.vue";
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
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// The toasts' queue, given to the Provider below: the block's own logic
// adds to it (React's useToastManager, read inside the Provider).
const toasts = Toast.createToastManager<ToastData>();

const nameIn = (model: Roadmap, taskId: string | undefined) =>
    dataOf(taskId ? model.get("task-by", { id: taskId }) : undefined).name;

// What a gesture committed, in the roadmap's words.
function said(model: Roadmap, event: CommandEvent): string | undefined {
    if (event.transient) return undefined;
    const payload = event.payload as { taskId?: string };
    const name = nameIn(model, payload.taskId);
    const task = payload.taskId ? model.get("task-by", { id: payload.taskId }) : undefined;
    if (event.command === "task.move" || event.command === "task.resize") {
        // The other tasks whose dates the commit changed: scheduling's.
        const starts = new Map(event.before.tasks.map((other) => [other.id, other.start]));
        const moved = event.after.tasks.filter(
            (other) =>
                other.type !== "summary" && other.id !== payload.taskId && starts.get(other.id) !== other.start,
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

const titleId = useId();
const title = useTemplateRef<ComponentPublicInstance>("title");
const root = useTemplateRef<HTMLDivElement>("root");
const narrow = useNarrow(root, 640);
const critical = ref(true);
// The model is replaced, never made reactive (it is the package's).
const model = shallowRef<Roadmap>(createRoadmap(startingPlan(), { critical: true, level: 1 }));
const state = shallowRef(model.value.state);
const message = ref("");
const selected = shallowRef<readonly string[]>([]);
// The drawer: the task edited (`null` adds one), its starting draft and
// the tasks it waits for, kept while it closes.
const drawerOpen = ref(false);
const editing = shallowRef<GanttTask | null>(null);
const start = shallowRef<TaskDraft>(newDraft());
const predecessors = shallowRef<readonly Predecessor[]>([]);
const confirmOpen = ref(false);

// The model's state, read again after every commit; a gesture by pointer
// or keyboard ends in a commit: said in the status line.
watch(
    model,
    (current, _previous, onCleanup) => {
        state.value = current.state;
        onCleanup(
            current.subscribe((event) => {
                state.value = current.state;
                const text = said(current, event);
                if (text) message.value = text;
            }),
        );
    },
    { immediate: true },
);

// The zoom is the model's: read again with its state.
const zoom = computed(() => {
    void state.value;
    return ZOOMS[model.value.get("zoom-level").level] ?? "week";
});
const tasks = computed(() => state.value.tasks.filter((task) => task.type === "task"));
const done = computed(() => tasks.value.filter((task) => (task.progress ?? 0) >= 1).length);
const goLive = computed(() => state.value.tasks.find((task) => task.id === "go-live")?.start);

const notify = (heading: string, description: string) =>
    toasts.add({
        title: heading,
        description,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });

// A keyboard gesture's steps; its drop is a commit, said above.
const announce = (event: Extract<EngineEvent, { type: "announce" }>) => {
    const name = nameIn(model.value, event.taskId);
    if (event.kind === "grab")
        message.value = `${name} grabbed. Left and Right move it a day, Shift with them moves its end, Enter drops it, Escape puts it back.`;
    else if (event.kind === "move" && event.start) message.value = `${name}, ${formatSpan(event.start, event.end)}.`;
    else if (event.kind === "cancel") message.value = `${name} put back.`;
};

const open = (task: GanttTask | null) => {
    editing.value = task;
    if (task) {
        const links = model.value
            .get("task-links-by", { taskId: task.id })
            .filter((link) => link.toTaskId === task.id)
            .map((link) => ({
                linkId: link.id,
                name: nameIn(model.value, link.fromTaskId),
            }));
        predecessors.value = links;
        start.value = draftOf(task, links);
    } else {
        predecessors.value = [];
        start.value = newDraft();
    }
    drawerOpen.value = true;
};

const close = () => {
    drawerOpen.value = false;
    selected.value = [];
};

function selectedChange(ids: readonly string[]) {
    selected.value = ids;
    const task = ids[0] ? model.value.get("task-by", { id: ids[0] }) : undefined;
    if (task) open(task);
}

function save(draft: TaskDraft) {
    const current = editing.value;
    const data = {
        ...dataOf(current ?? undefined),
        name: draft.name,
        ...(draft.assignee ? { assignee: draft.assignee } : {}),
    };
    if (!draft.assignee) delete data.assignee;
    const dates = draft.range && {
        start: toIso(draft.range.start),
        end: addDays(toIso(draft.range.end), 1),
    };
    if (!current) {
        const result = model.value.run("task.add", {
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
            message.value = `The task was not added: ${result.error.message}`;
            return;
        }
        close();
        message.value = `${draft.name} added to ${PHASES.find((phase) => phase.id === draft.phase)?.name}.`;
        notify("Task added", `${draft.name} is on the roadmap.`);
        return;
    }
    const taskId = current.id;
    const commands: { command: string; payload: unknown }[] = [
        { command: "task.set-data", payload: { taskId, data } },
    ];
    if (current.type === "task" && dates) {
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
    if (current.type === "milestone" && dates) {
        commands.push({
            command: "task.update",
            payload: { taskId, fields: { start: dates.start } },
        });
    }
    for (const link of predecessors.value) {
        if (!draft.links.includes(link.linkId)) {
            commands.push({
                command: "link.remove",
                payload: { linkId: link.linkId },
            });
        }
    }
    const result = model.value.run("batch", { commands });
    if (!result.ok) {
        message.value = `The changes were not saved: ${result.error.message}`;
        return;
    }
    close();
    message.value = `${draft.name} saved.`;
    notify("Task updated", `${draft.name}’s details were saved.`);
}

function remove() {
    const current = editing.value;
    if (!current) return;
    const name = dataOf(current).name;
    model.value.run("task.remove", { taskId: current.id });
    confirmOpen.value = false;
    message.value = `${name} deleted.`;
    notify("Task deleted", `${name} and its links left the roadmap.`);
}

function showCritical(on: boolean) {
    // The features are fixed for a model's life: a new model, from the
    // chart's document, at the same zoom. The engine keeps the scroll.
    model.value = createRoadmap(model.value.get("gantt-json"), {
        critical: on,
        level: model.value.get("zoom-level").level,
    });
    critical.value = on;
    message.value = on
        ? "Critical path shown: the marked tasks and links set the go-live date."
        : "Critical path hidden.";
}

function zoomTo(value: string) {
    const level = ZOOMS.indexOf(value as Zoom);
    if (level < 0) return;
    model.value.run("zoom.set", { level });
    message.value = `A ${value} per column.`;
}

const titleElement = () => title.value?.$el as HTMLElement | undefined;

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
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            ref="root"
            :class="
                cn(
                    'palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast',
                    props.class,
                )
            "
        >
            <header class="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-palette-line px-4 py-3">
                <div class="flex min-w-0 flex-1 flex-col">
                    <Text.Heading :id="titleId" ref="title" :tabindex="-1" class="text-lg outline-none">{{
                        PROJECT
                    }}</Text.Heading>
                    <p class="text-sm text-palette-accent/85">{{
                        `${tasks.length} tasks, ${done} done${goLive ? `, going live ${formatDay(goLive)}` : ""}`
                    }}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <SegmentedControl.Root aria-label="Zoom" :value="zoom" @update:value="zoomTo">
                        <SegmentedControl.Item v-for="level in ZOOMS" :key="level" :value="level">
                            <SegmentedControl.ItemText class="capitalize">{{ level }}</SegmentedControl.ItemText>
                        </SegmentedControl.Item>
                    </SegmentedControl.Root>
                    <Toggle variant="outline" :pressed="critical" @update:pressed="showCritical">
                        <RouteIcon aria-hidden="true" />Critical path</Toggle
                    >
                    <Clickable.Button
                        class="palette-neutral"
                        @click="
                            () => {
                                selected = [];
                                open(null);
                            }
                        "
                    >
                        <PlusIcon aria-hidden="true" />Add task</Clickable.Button
                    >
                </div>
            </header>
            <section :aria-labelledby="titleId" class="flex min-h-0 flex-1 flex-col gap-2 p-4">
                <RoadmapChart
                    :model="model"
                    :narrow="narrow"
                    :selected="selected"
                    :label="`${PROJECT} roadmap`"
                    @selected-change="selectedChange"
                    @announce="announce"
                />
                <p role="status" class="min-h-5 text-sm text-palette-accent/85">{{ message }}</p>
            </section>
            <TaskDrawer
                :open="drawerOpen"
                :task="editing"
                :predecessors="predecessors"
                :start="start"
                :anchor="root"
                @open-change="
                    (next: boolean) => {
                        if (!next) close();
                    }
                "
                @save="save"
                @delete="
                    () => {
                        close();
                        confirmOpen = true;
                    }
                "
            />
            <DeleteTaskDialog
                :open="confirmOpen"
                :name="editing ? dataOf(editing).name : ''"
                :final-focus="titleElement"
                @open-change="(next: boolean) => (confirmOpen = next)"
                @confirm="remove"
            />
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
