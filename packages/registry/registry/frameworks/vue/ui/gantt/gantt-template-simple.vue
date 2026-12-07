<script lang="ts">
import { type GanttDocument, useGantt } from "@fragiola/gantt-vue";
import { drag } from "@fragiola/gantt-vue/drag";
import { linking } from "@fragiola/gantt-vue/linking";
import { selection } from "@fragiola/gantt-vue/selection";
import { defineComponent, onBeforeUnmount, type PropType } from "vue";

const FEATURES = [selection(), drag(), linking()] as const;

// The document after every commit, to the app.
const DocumentChanges = defineComponent({
    name: "GanttDocumentChanges",
    props: {
        onChange: {
            type: Function as PropType<(document: GanttDocument) => void>,
            required: true,
        },
    },
    setup(props) {
        const { model } = useGantt();
        onBeforeUnmount(model.subscribe(() => props.onChange(model.get("gantt-json") as GanttDocument)));
        return () => null;
    },
});
</script>

<script setup lang="ts" generic="T extends GanttTypes = AnyTypes">
import type {
    AnyTypes,
    GanttTask,
    GanttTypes,
    ScaleCell as ScaleCellLayout,
} from "@fragiola/gantt-vue";
import GanttBar from "./gantt-bar.vue";
import GanttCell from "./gantt-cell.vue";
import GanttDragPreview from "./gantt-drag-preview.vue";
import GanttLink from "./gantt-link.vue";
import GanttLinkHandle from "./gantt-link-handle.vue";
import GanttLinkPreview from "./gantt-link-preview.vue";
import GanttLinks from "./gantt-links.vue";
import GanttListHeader from "./gantt-list-header.vue";
import GanttListSpacer from "./gantt-list-spacer.vue";
import GanttProgress from "./gantt-progress.vue";
import GanttProgressHandle from "./gantt-progress-handle.vue";
import GanttResizeHandle from "./gantt-resize-handle.vue";
import GanttRoot from "./gantt-root.vue";
import GanttRow from "./gantt-row.vue";
import GanttRows from "./gantt-rows.vue";
import GanttScale from "./gantt-scale.vue";
import GanttScaleCell from "./gantt-scale-cell.vue";
import GanttScaleRow from "./gantt-scale-row.vue";
import GanttTaskName from "./gantt-task-name.vue";
import GanttTimelineCell from "./gantt-timeline-cell.vue";
import GanttToggle from "./gantt-toggle.vue";

// Gantt.Template.Simple — a whole Gantt chart in one line, from its
// document:
//
//   <Gantt.Template.Simple :default-document="PLAN" aria-label="Plan" />
//
// The scale (the document's scale rows, each cell's `Intl` label) above the
// rows: the task list of one column (each task's name, a summary's toggle,
// indented by level) beside the timeline (each task's bar with its
// progress, a summary's and a milestone's own shape), and the links between
// them. A bar moves and resizes by pointer and keyboard, its progress has a
// handle, a link is drawn from either end of a bar, and a press selects a
// task. Its features: selection, drag and linking. It is assembled from the
// `Gantt.*` parts and nothing else: a chart that outgrows it copies this
// file and edits the parts (React's templates/simple.tsx says more).
//
// The model: the Root makes it from `default-document`, read once at mount;
// `v-model:selected`, the engine's events (`@task-click`, `@link-click`,
// `@announce`) and every other Root attribute fall through.
// `@document-change` receives the document after every change (to save
// it); `task-name` names a task (its `data.name`, else its id) and
// `list-label` heads the list ("Task").
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props: a bar's palette is the parts' class, in a copy of
//    this file.
// 3. One `class`, on the Root (it falls through); the props stay flat and
//    few.
const props = withDefaults(
    defineProps<{
        /** the list's header (default "Task") */
        listLabel?: string;
        /** a task's name in the list and the timeline cell's label (default its `data.name`, else its id) */
        taskName?: (task: GanttTask<T>) => string;
        /** the document after every change, to save it (`@document-change`) */
        onDocumentChange?: (document: GanttDocument<T>) => void;
    }>(),
    { listLabel: "Task" },
);

// A task's `data.name` when it is text, else its id.
function nameOf(task: GanttTask<T>): string {
    const data = task.data as { name?: unknown } | undefined;
    return typeof data?.name === "string" ? data.name : task.id;
}

const name = (task: GanttTask<T>) => (props.taskName ?? nameOf)(task);

// A scale cell's label: its `Intl` parts, joined.
const label = (cell: ScaleCellLayout) => cell.parts.map((part) => part.value).join("");

const changed = (document: GanttDocument) => props.onDocumentChange?.(document as unknown as GanttDocument<T>);
</script>

<template>
    <GanttRoot :features="FEATURES">
        <DocumentChanges v-if="props.onDocumentChange" :on-change="changed" />
        <GanttScale v-slot="{ index }">
            <GanttScaleRow :index="index">
                <template #start>
                    <GanttListHeader v-if="index === 0">{{ props.listLabel }}</GanttListHeader>
                    <GanttListSpacer v-else />
                </template>
                <template #default="{ cell }">
                    <GanttScaleCell :cell="cell">{{ label(cell) }}</GanttScaleCell>
                </template>
            </GanttScaleRow>
        </GanttScale>
        <GanttRows v-slot="{ task }">
            <GanttRow>
                <GanttCell>
                    <GanttToggle />
                    <GanttTaskName>{{ name(task as GanttTask<T>) }}</GanttTaskName>
                </GanttCell>
                <GanttTimelineCell :aria-label="name(task as GanttTask<T>)">
                    <GanttBar>
                        <template v-if="task.type === 'task'">
                            <GanttProgress>
                                <GanttProgressHandle />
                            </GanttProgress>
                            <GanttResizeHandle edge="start" />
                            <GanttResizeHandle edge="end" />
                        </template>
                        <GanttLinkHandle end="start" />
                        <GanttLinkHandle end="finish" />
                    </GanttBar>
                </GanttTimelineCell>
            </GanttRow>
        </GanttRows>
        <GanttLinks v-slot="{ linkId }">
            <GanttLink :link-id="linkId" />
        </GanttLinks>
        <GanttDragPreview />
        <GanttLinkPreview />
    </GanttRoot>
</template>
