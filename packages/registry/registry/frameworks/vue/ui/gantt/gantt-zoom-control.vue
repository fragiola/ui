<script setup lang="ts">
import type { GanttModel } from "@fragiola/gantt-vue";
import { ZoomInIcon, ZoomOutIcon } from "@lucide/vue";
import { type HTMLAttributes, shallowRef, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { ButtonGroup } from "#/ui/button-group";

// ZoomControl — the registry's Button Group of two outline Clickables, "Zoom
// out" and "Zoom in", each disabled at the end of the levels. It takes the
// chart's model (`:model`, with `zoom()` installed: the Root's, from
// `useGanttRef`, or the one the app made) and runs the commands `zoom()`
// adds to it, so it needs no import of the entry. Every other Button Group
// prop (`orientation`) falls through.

// What it reads and runs on the model, whatever its types and features.
type ZoomModel = {
    get(query: string): unknown;
    run(command: string, payload: object): unknown;
    subscribe(listener: () => void): () => void;
};

type ZoomState = { level: number; cellWidth: number };

type ZoomLevel = { minCellWidth: number; maxCellWidth: number };

const props = defineProps<{
    /** the chart's model, with `zoom()` installed */
    // any chart's model, whatever its types and other features
    model: GanttModel<any, any>;
    class?: HTMLAttributes["class"];
}>();

// Whether the model can zoom in and out.
function boundsOf(model: ZoomModel) {
    const zoom = model.get("zoom-level") as ZoomState;
    const levels = model.get("zoom-levels") as readonly ZoomLevel[];
    const level = levels[zoom.level];
    const first = zoom.level === 0;
    const last = zoom.level === levels.length - 1;
    return {
        zoomIn: !(last && level && zoom.cellWidth >= level.maxCellWidth),
        zoomOut: !(first && level && zoom.cellWidth <= level.minCellWidth),
    };
}

const zoom = () => props.model as unknown as ZoomModel;

// Read again after every commit.
const can = shallowRef(boundsOf(zoom()));
watch(
    () => props.model,
    (_model, _previous, onCleanup) => {
        const model = zoom();
        const read = () => {
            const next = boundsOf(model);
            if (next.zoomIn !== can.value.zoomIn || next.zoomOut !== can.value.zoomOut) can.value = next;
        };
        read();
        onCleanup(model.subscribe(read));
    },
    { immediate: true },
);
</script>

<template>
    <ButtonGroup.Root aria-label="Zoom" data-slot="gantt-zoom-control" :class="cn(timeline.zoomControl(), props.class)">
        <Clickable.Button
            variant="outline"
            shape="square"
            size="sm"
            aria-label="Zoom out"
            :disabled="!can.zoomOut"
            @click="zoom().run('zoom.out', {})"
        >
            <ZoomOutIcon aria-hidden="true" :class="iconSize.buttonSm" />
        </Clickable.Button>
        <Clickable.Button
            variant="outline"
            shape="square"
            size="sm"
            aria-label="Zoom in"
            :disabled="!can.zoomIn"
            @click="zoom().run('zoom.in', {})"
        >
            <ZoomInIcon aria-hidden="true" :class="iconSize.buttonSm" />
        </Clickable.Button>
    </ButtonGroup.Root>
</template>
