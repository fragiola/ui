<script setup lang="ts">
import type { BarState, EngineEvent, GanttTask } from "@fragiola/gantt-vue";
import type { DragPreviewState } from "@fragiola/gantt-vue/drag";
import { Badge } from "#/atoms/badge";
import type { Roadmap } from "#/blocks/project-01/components/roadmap";
import { dataOf, formatSpan, paletteOf, personOf } from "#/blocks/project-01/data";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Gantt } from "#/ui/gantt";

// The roadmap's chart: the phases (summaries), their tasks and milestones
// in the list, each task's owner beside its name while the block is wide,
// and the timeline, where a bar moves, resizes, sets its progress and links
// to another by pointer and keyboard. A bar wears its phase's palette, or
// `palette-danger` on the critical path. The model is made by
// `createRoadmap` (./roadmap.ts).
const props = defineProps<{
    model: Roadmap;
    /** the list keeps only the task names, narrower */
    narrow: boolean;
    selected: readonly string[];
    label: string;
}>();

type AnnounceEvent = Extract<EngineEvent, { type: "announce" }>;

const emit = defineEmits<{
    selectedChange: [taskIds: readonly string[]];
    announce: [event: AnnounceEvent];
}>();

const nameOf = (task: GanttTask) => dataOf(task).name;

// A bar's classes: its phase's palette, unless the critical path (or a
// refused drop) paints it `palette-danger` (React's className of the
// bar's state, through the bar's `#render` slot).
const barClass = (base: unknown, state: BarState) =>
    cn(
        base as string,
        state.critical || state.refused ? undefined : paletteOf(state.task as GanttTask),
    );

// Where a dragged bar would land, above it: its dates, or its progress.
const candidate = ({ preview }: DragPreviewState) =>
    preview.mode === "progress"
        ? `${Math.round((preview.progress ?? 0) * 100)}%`
        : formatSpan(preview.start, preview.end);
</script>

<template>
    <Gantt.Root
        :model="props.model"
        :columns="props.narrow ? 1 : 2"
        :selected="props.selected"
        :aria-label="props.label"
        :class="cn('min-h-0 flex-1 [--gantt-column:--spacing(16)]', props.narrow && '[--gantt-name:--spacing(44)]')"
        @update:selected="(ids: readonly string[]) => emit('selectedChange', ids)"
        @announce="(event: AnnounceEvent) => emit('announce', event)"
    >
        <Gantt.Scale v-slot="{ index }">
            <Gantt.ScaleRow :index="index">
                <template #start>
                    <template v-if="index === 0">
                        <Gantt.ListHeader>Task</Gantt.ListHeader>
                        <Gantt.ListHeader v-if="!props.narrow" :column="1">Owner</Gantt.ListHeader>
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
                <Gantt.Cell v-if="!props.narrow" :column="1">
                    <template v-if="personOf(dataOf(task).assignee)">
                        <Avatar.Root aria-hidden="true" class="size-6">
                            <Avatar.Fallback class="text-xs">{{ personOf(dataOf(task).assignee)?.initials }}</Avatar.Fallback>
                        </Avatar.Root>
                        <span class="sr-only">{{ personOf(dataOf(task).assignee)?.label }}</span>
                    </template>
                </Gantt.Cell>
                <Gantt.TimelineCell :aria-label="nameOf(task)">
                    <Gantt.Bar>
                        <template #render="{ props: bar, state, children }">
                            <div v-bind="{ ...bar, class: barClass(bar.class, state) }"><component :is="children" /></div>
                        </template>
                        <template #default>
                            <template v-if="task.type === 'task'">
                                <Gantt.Progress>
                                    <Gantt.ProgressHandle />
                                </Gantt.Progress>
                                <Gantt.ResizeHandle edge="start" />
                                <Gantt.ResizeHandle edge="end" />
                            </template>
                            <template v-if="task.type !== 'summary'">
                                <Gantt.LinkHandle end="start" />
                                <Gantt.LinkHandle end="finish" />
                            </template>
                        </template>
                    </Gantt.Bar>
                </Gantt.TimelineCell>
            </Gantt.Row>
        </Gantt.Rows>
        <Gantt.Links v-slot="{ linkId }">
            <Gantt.Link :link-id="linkId" />
        </Gantt.Links>
        <Gantt.DragPreview v-slot="state">
            <Badge variant="solid" class="absolute -top-1 start-0 -translate-y-full whitespace-nowrap">{{
                candidate(state)
            }}</Badge>
        </Gantt.DragPreview>
        <Gantt.LinkPreview />
    </Gantt.Root>
</template>
