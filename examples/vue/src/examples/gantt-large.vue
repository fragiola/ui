<script setup lang="ts">
import type { GanttDocumentInput, GanttTask } from "@fragiola/gantt-vue";
import { Gantt } from "#/components/ui/gantt";

// A large plan: 100 phases of 49 tasks, 5,000 rows and as many links, built
// in code. Only the rows, the scale cells and the links in view are
// rendered, so scrolling either way stays smooth; the row height follows
// the design's density (the styled Root keeps it on the spacing scale), so
// the window is exact at any density.

const PHASES = 100;
const PER_PHASE = 49;

function addDays(date: string, days: number): string {
    const [y, m, d] = date.split("-").map(Number) as [number, number, number];
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function largePlan(): GanttDocumentInput {
    const tasks: GanttDocumentInput["tasks"][number][] = [];
    const links: NonNullable<GanttDocumentInput["links"]>[number][] = [];
    let previous: string | undefined;
    for (let p = 0; p < PHASES; p++) {
        tasks.push({
            id: `phase-${p}`,
            type: "summary",
            data: { name: `Phase ${p + 1}` },
        });
        for (let i = 0; i < PER_PHASE; i++) {
            const n = p * PER_PHASE + i;
            const id = `task-${n}`;
            const start = addDays("2026-12-01", Math.floor(n / 6) % 300);
            tasks.push({
                id,
                parentId: `phase-${p}`,
                type: "task",
                start,
                end: addDays(start, 2 + (n % 5)),
                progress: (n % 10) / 10,
                data: { name: `Task ${n + 1}` },
            });
            if (previous)
                links.push({
                    id: `${previous}-${id}`,
                    fromTaskId: previous,
                    toTaskId: id,
                    type: "finish-to-start",
                });
            previous = id;
        }
    }
    return {
        version: 1,
        tasks,
        links,
        settings: {
            range: { start: "2026-11-29", end: "2027-10-10" },
            cellWidth: 24,
        },
    };
}

const PLAN = largePlan();

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;
</script>

<template>
    <Gantt.Root
        :default-document="PLAN"
        aria-label="Five thousand tasks"
        class="h-120"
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
