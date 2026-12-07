<script setup lang="ts">
import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
} from "@fragiola/gantt-vue";
import { baselines } from "@fragiola/gantt-vue/baselines";
import { drag } from "@fragiola/gantt-vue/drag";
import { Clickable } from "#/components/atoms/clickable";
import { Gantt } from "#/components/ui/gantt";

// Baselines: baselines() keeps each task's planned span (`baseline`) and the
// Baseline part draws it as a `line` ghost under the bar, so the slip shows.
// Move a bar and the ghost stays where it was planned; "Set baseline" runs
// `project.set-baseline`, which takes today's plan as the new one.

const FEATURES = [baselines(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "survey",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-05",
            baseline: { start: "2026-12-01", end: "2026-12-04" },
            data: { name: "Site survey" },
        },
        {
            id: "permits",
            type: "task",
            start: "2026-12-05",
            end: "2026-12-12",
            baseline: { start: "2026-12-04", end: "2026-12-09" },
            data: { name: "Permits" },
        },
        {
            id: "foundation",
            type: "task",
            start: "2026-12-12",
            end: "2026-12-19",
            baseline: { start: "2026-12-09", end: "2026-12-16" },
            data: { name: "Foundation" },
        },
        {
            id: "frame",
            type: "task",
            start: "2026-12-19",
            end: "2026-12-24",
            baseline: { start: "2026-12-16", end: "2026-12-23" },
            data: { name: "Framing" },
        },
    ],
    links: [
        {
            id: "s-p",
            fromTaskId: "survey",
            toTaskId: "permits",
            type: "finish-to-start",
        },
        {
            id: "p-f",
            fromTaskId: "permits",
            toTaskId: "foundation",
            type: "finish-to-start",
        },
        {
            id: "f-f",
            fromTaskId: "foundation",
            toTaskId: "frame",
            type: "finish-to-start",
        },
    ],
    settings: { range: { start: "2026-11-29", end: "2026-12-30" } },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const model = createGanttModel(PLAN, { features: FEATURES });
</script>

<template>
    <div class="flex w-full flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
            <p class="text-sm text-palette-accent/85">The ghost under each bar is its planned span.</p>
            <Clickable.Button variant="outline" size="sm" @click="model.run('project.set-baseline', {})">Set baseline</Clickable.Button>
        </div>
        <Gantt.Root
            :model="model"
            aria-label="Building works"
            class="h-56"
        >
            <Gantt.Scale v-slot="{ index }">
                <Gantt.ScaleRow :index="index">
                    <template #start>
                        <Gantt.ListHeader v-if="index === 0">Task</Gantt.ListHeader>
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
                    <Gantt.TimelineCell :aria-label="nameOf(task)">
                        <Gantt.Baseline />
                        <Gantt.Bar>
                            <Gantt.ResizeHandle edge="start" />
                            <Gantt.ResizeHandle edge="end" />
                        </Gantt.Bar>
                    </Gantt.TimelineCell>
                </Gantt.Row>
            </Gantt.Rows>
            <Gantt.Links v-slot="{ linkId }">
                <Gantt.Link :link-id="linkId" />
            </Gantt.Links>
            <Gantt.DragPreview />
        </Gantt.Root>
    </div>
</template>
