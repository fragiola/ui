<script setup lang="ts">
import {
    createGanttModel,
    type GanttDocumentInput,
    type GanttTask,
    type LinkType,
} from "@fragiola/gantt-vue";
import { linking } from "@fragiola/gantt-vue/linking";
import { onBeforeUnmount, ref, shallowRef } from "vue";
import { Gantt } from "#/components/ui/gantt";

// Linking tasks: linking() takes a press on a LinkHandle (the ring past
// either end of a bar, shown while its row is hovered) and draws the
// LinkPreview to the pointer; released on another bar's end, it adds a
// link of the type the two ends make (finish to start, start to start, …).
// The preview turns danger where the model refuses the link (a cycle, the
// same task). By keyboard, Enter on a bar's cell starts a link from its
// finish. A press on a link picks it (the Root's @link-click; the app marks
// it `data-selected`, which the Link styles); Delete removes it through the
// model's `link.remove`.

const FEATURES = [linking()] as const;

const PLAN: GanttDocumentInput = {
    version: 1,
    tasks: [
        {
            id: "copy",
            type: "task",
            start: "2026-12-01",
            end: "2026-12-04",
            data: { name: "Copy" },
        },
        {
            id: "layout",
            type: "task",
            start: "2026-12-02",
            end: "2026-12-07",
            data: { name: "Layout" },
        },
        {
            id: "images",
            type: "task",
            start: "2026-12-07",
            end: "2026-12-10",
            data: { name: "Images" },
        },
        {
            id: "proof",
            type: "task",
            start: "2026-12-10",
            end: "2026-12-12",
            data: { name: "Proofreading" },
        },
        {
            id: "print",
            type: "milestone",
            start: "2026-12-14",
            data: { name: "To print" },
        },
    ],
    links: [
        {
            id: "copy-layout",
            fromTaskId: "copy",
            toTaskId: "layout",
            type: "start-to-start",
        },
        {
            id: "layout-images",
            fromTaskId: "layout",
            toTaskId: "images",
            type: "finish-to-start",
        },
    ],
    settings: {
        range: { start: "2026-11-29", end: "2026-12-20" },
        cellWidth: 28,
    },
};

const TYPES: Record<LinkType, string> = {
    "finish-to-start": "finish to start",
    "start-to-start": "start to start",
    "finish-to-finish": "finish to finish",
    "start-to-finish": "start to finish",
};

const nameOf = (task: GanttTask) => (task.data as { name: string }).name;

const model = createGanttModel(PLAN, { features: FEATURES });
const picked = ref<string | null>(null);
const links = shallowRef(model.state.links);
onBeforeUnmount(model.subscribe(() => (links.value = model.state.links)));

const describe = (linkId: string) => {
    const found = links.value.find((l) => l.id === linkId);
    if (!found) return "";
    const from = model.get("task-by", { id: found.fromTaskId });
    const to = model.get("task-by", { id: found.toTaskId });
    return `${from ? nameOf(from) : ""} → ${to ? nameOf(to) : ""}, ${TYPES[found.type]}`;
};

function remove(event: KeyboardEvent) {
    if (event.key !== "Delete" || !picked.value) return;
    model.run("link.remove", { linkId: picked.value });
    picked.value = null;
}
</script>

<template>
    <div class="flex w-full flex-col gap-2">
        <Gantt.Root
            :model="model"
            aria-label="Brochure"
            class="h-64"
            @link-click="(event: { linkId: string }) => (picked = event.linkId)"
            @keydown="remove"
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
                            <Gantt.LinkHandle end="start" />
                            <Gantt.LinkHandle end="finish" />
                        </Gantt.Bar>
                    </Gantt.TimelineCell>
                </Gantt.Row>
            </Gantt.Rows>
            <Gantt.Links v-slot="{ linkId }">
                <Gantt.Link :link-id="linkId" :data-selected="linkId === picked ? '' : undefined" />
            </Gantt.Links>
            <Gantt.LinkPreview />
        </Gantt.Root>
        <p role="status" class="text-sm text-palette-accent/85">
            {{ picked ? `${describe(picked)} — Delete removes it.` : `${links.length} links. Draw one from a ring past a bar's end.` }}
        </p>
    </div>
</template>
