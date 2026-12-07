<script setup lang="ts">
import type { GanttDocumentInput, GanttTask } from "@fragiola/gantt-vue";
import { drag } from "@fragiola/gantt-vue/drag";
import { scheduling } from "@fragiola/gantt-vue/scheduling";
import { workingTime } from "@fragiola/gantt-vue/working-time";
import { Gantt } from "#/components/ui/gantt";

// Working time and auto-scheduling: workingTime() reads the document's
// working weekdays and its holidays (Christmas and New Year's Day), so a
// duration counts working days and a move keeps them — a five-day task
// moved over a weekend still takes five working days. Non-working days
// carry `data-non-working`, which the scale stripes. scheduling() keeps
// every task as early as its links allow: drag Build later, and Test and
// the release follow.

const FEATURES = [workingTime(), scheduling(), drag()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "spec",
            type: "task",
            start: "2026-12-14",
            end: "2026-12-17",
            data: { name: "Spec" },
        },
        {
            id: "build",
            type: "task",
            start: "2026-12-17",
            end: "2026-12-24",
            data: { name: "Build" },
        },
        {
            id: "test",
            type: "task",
            start: "2026-12-28",
            end: "2026-12-31",
            data: { name: "Test" },
        },
        {
            id: "release",
            type: "milestone",
            start: "2027-01-04",
            data: { name: "Release" },
        },
    ],
    links: [
        {
            id: "spec-build",
            fromTaskId: "spec",
            toTaskId: "build",
            type: "finish-to-start",
        },
        {
            id: "build-test",
            fromTaskId: "build",
            toTaskId: "test",
            type: "finish-to-start",
        },
        {
            id: "test-release",
            fromTaskId: "test",
            toTaskId: "release",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-12-13", end: "2027-01-17" },
        cellWidth: 32,
        workingTime: {
            weekdays: [1, 2, 3, 4, 5],
            exceptions: [
                { date: "2026-12-25", working: false },
                { date: "2027-01-01", working: false },
            ],
        },
    },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;
</script>

<template>
    <Gantt.Root
        :default-document="PLAN"
        :features="FEATURES"
        aria-label="Release over the holidays"
        class="h-60"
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
                    <Gantt.Bar>
                        <template v-if="task.type === 'task'">
                            <Gantt.ResizeHandle edge="start" />
                            <Gantt.ResizeHandle edge="end" />
                        </template>
                    </Gantt.Bar>
                </Gantt.TimelineCell>
            </Gantt.Row>
        </Gantt.Rows>
        <Gantt.Links v-slot="{ linkId }">
            <Gantt.Link :link-id="linkId" />
        </Gantt.Links>
        <Gantt.DragPreview />
    </Gantt.Root>
</template>
