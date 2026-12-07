<script setup lang="ts">
import {
    type GanttDocumentInput,
    type GanttTask,
    useGanttValue,
} from "@fragiola/gantt-vue";
import { selection } from "@fragiola/gantt-vue/selection";
import { defineComponent, type PropType } from "vue";
import { Gantt } from "#/components/ui/gantt";

// A project plan from the parts: a task list of three columns (the name,
// the start, the length) beside the timeline, in one treegrid. The Root is
// told `:columns="3"`, so the timeline cell is the fourth column and the
// arrows walk them all; each column after the name sticks after the ones
// before it. Each phase's bars wear its palette, from the bar's class (the
// row's task). A press selects a task (selection()), Ctrl or Cmd adds one.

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

const barPalette = (task: GanttTask) => PALETTES[task.parentId ?? task.id];

const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

// A task's start and its length in days: its own, or a summary's span.
const Span = defineComponent({
    name: "Span",
    props: {
        taskId: { type: String, required: true },
        part: { type: String as PropType<"start" | "length">, required: true },
    },
    setup(props) {
        const span = useGanttValue((model) =>
            model.get("task-span-by", { taskId: props.taskId }),
        );
        return () => {
            const value = span.value;
            if (!value) return null;
            if (props.part === "start") return day.format(value.start);
            const days = Math.round((value.end - value.start) / 86_400_000);
            return days > 0 ? `${days} d` : "—";
        };
    },
});
</script>

<template>
    <Gantt.Root
        :default-document="PLAN"
        :features="FEATURES"
        :columns="3"
        aria-label="Product release plan"
        class="h-120"
    >
        <Gantt.Scale v-slot="{ index }">
            <Gantt.ScaleRow :index="index">
                <!-- the top scale row starts with the list's three column headers, the others with the list's place -->
                <template #start>
                    <template v-if="index === 0">
                        <Gantt.ListHeader>Task</Gantt.ListHeader>
                        <Gantt.ListHeader :column="1">Start</Gantt.ListHeader>
                        <Gantt.ListHeader :column="2">Length</Gantt.ListHeader>
                    </template>
                    <Gantt.ListSpacer v-else />
                </template>
                <template #default="{ cell }">
                    <Gantt.ScaleCell :cell="cell">{{ cell.parts.map((part) => part.value).join("") }}</Gantt.ScaleCell>
                </template>
            </Gantt.ScaleRow>
        </Gantt.Scale>
        <Gantt.Rows v-slot="{ task }">
            <Gantt.Row>
                <Gantt.Cell>
                    <Gantt.Toggle />
                    <Gantt.TaskName>{{ nameOf(task) }}</Gantt.TaskName>
                </Gantt.Cell>
                <Gantt.Cell :column="1">
                    <Span :task-id="task.id" part="start" />
                </Gantt.Cell>
                <Gantt.Cell :column="2">
                    <Span :task-id="task.id" part="length" />
                </Gantt.Cell>
                <Gantt.TimelineCell :aria-label="nameOf(task)">
                    <Gantt.Bar :class="barPalette(task)">
                        <Gantt.Progress v-if="task.type === 'task'" />
                    </Gantt.Bar>
                </Gantt.TimelineCell>
            </Gantt.Row>
        </Gantt.Rows>
        <Gantt.Links v-slot="{ linkId }">
            <Gantt.Link :link-id="linkId" />
        </Gantt.Links>
    </Gantt.Root>
</template>
