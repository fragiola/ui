<script setup lang="ts">
import type { GanttDocumentInput, GanttTask } from "@fragiola/gantt-vue";
import { reorder } from "@fragiola/gantt-vue/reorder";
import { Gantt } from "#/components/ui/gantt";

// Reordering rows: reorder() moves a task with its whole branch. Drag a
// row by its list cell: the DropIndicator draws a line before or after the
// row it would land at, or a box around a summary it would go inside, and
// turns danger where the move is refused (into its own branch). By
// keyboard, Alt and Up or Down move the focused row among its siblings,
// Alt and Right or Left indent and outdent it.

const FEATURES = [reorder()] as const;

const task = (
    id: string,
    name: string,
    parentId: string,
    start: string,
    end: string,
) => ({ id, parentId, type: "task" as const, start, end, data: { name } });

const BACKLOG: GanttDocumentInput = {
    version: 1,
    tasks: [
        { id: "now", type: "summary", data: { name: "This sprint" } },
        task("login", "Sign-in page", "now", "2026-12-01", "2026-12-04"),
        task("reset", "Password reset", "now", "2026-12-03", "2026-12-08"),
        task("audit", "Audit log", "now", "2026-12-07", "2026-12-11"),
        { id: "next", type: "summary", data: { name: "Next sprint" } },
        task("export", "CSV export", "next", "2026-12-14", "2026-12-17"),
        task("billing", "Billing page", "next", "2026-12-15", "2026-12-22"),
        { id: "later", type: "summary", data: { name: "Later" } },
        task("themes", "Custom themes", "later", "2026-12-28", "2027-01-04"),
    ],
    links: [],
    settings: {
        range: { start: "2026-11-29", end: "2027-01-10" },
        cellWidth: 28,
    },
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;
</script>

<template>
    <Gantt.Root
        :default-document="BACKLOG"
        :features="FEATURES"
        aria-label="Backlog"
        class="h-96"
    >
        <Gantt.Scale v-slot="{ index }">
            <Gantt.ScaleRow :index="index">
                <template #start>
                    <Gantt.ListHeader v-if="index === 0">Item</Gantt.ListHeader>
                    <Gantt.ListSpacer v-else />
                </template>
                <template #default="{ cell }">
                    <Gantt.ScaleCell :cell="cell">{{ cell.parts.map((part) => part.value).join("") }}</Gantt.ScaleCell>
                </template>
            </Gantt.ScaleRow>
        </Gantt.Scale>
        <Gantt.Rows v-slot="{ task }">
            <Gantt.Row>
                <Gantt.Cell class="cursor-grab">
                    <Gantt.Toggle />
                    <Gantt.TaskName>{{ nameOf(task) }}</Gantt.TaskName>
                </Gantt.Cell>
                <Gantt.TimelineCell :aria-label="nameOf(task)">
                    <Gantt.Bar />
                </Gantt.TimelineCell>
            </Gantt.Row>
        </Gantt.Rows>
        <Gantt.Links v-slot="{ linkId }">
            <Gantt.Link :link-id="linkId" />
        </Gantt.Links>
        <Gantt.DropIndicator />
    </Gantt.Root>
</template>
