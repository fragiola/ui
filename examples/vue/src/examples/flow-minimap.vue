<script setup lang="ts">
import type { FlowEdgeInput, FlowNodeInput, FlowTypes } from "@fragiola/flow-vue";
import { drag } from "@fragiola/flow-vue/drag";
import { minimap } from "@fragiola/flow-vue/minimap";
import { selection } from "@fragiola/flow-vue/selection";
import { Flow } from "#/components/ui/flow";

// A larger map with the minimap and the controls: forty steps in a grid,
// more than the canvas shows. The minimap (`minimap()`) draws every node
// small and veils what the canvas does not show; drag on it or scroll it
// to move the view. The controls zoom in and out around the centre, fit
// every node, and lock the flow — no dragging or selecting, pan and zoom
// still on — each button disabled while its action cannot run.

interface Types extends FlowTypes {
    readonly nodes: { step: { label: string } };
}

const features = [selection(), drag(), minimap()] as const;

const COLUMNS = 8;

const NODES: FlowNodeInput<Types>[] = Array.from({ length: 40 }, (_, i) => ({
    id: `s${i}`,
    type: "step",
    position: { x: (i % COLUMNS) * 190, y: Math.floor(i / COLUMNS) * 120 },
    data: { label: `Step ${i + 1}` },
    selected: i === 9,
}));

const EDGES: FlowEdgeInput<Types>[] = NODES.slice(1).map((node, i) => ({
    id: `e${i}`,
    source: `s${i}`,
    target: node.id as string,
}));
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <Flow.Root
            :features="features"
            :default-nodes="NODES"
            :default-edges="EDGES"
            :default-viewport="{ x: 24, y: 24, zoom: 0.9 }"
            aria-label="Onboarding steps"
            class="h-[420px]"
        >
            <Flow.Background />
            <Flow.Viewport>
                <Flow.Edges v-slot="{ edge }">
                    <Flow.Edge :edge="edge" />
                </Flow.Edges>
                <Flow.Nodes v-slot="{ node }">
                    <Flow.Node :node="node" :aria-label="node.data.label">
                        {{ node.data.label }}
                        <Flow.Handle type="target" side="left" />
                        <Flow.Handle type="source" side="right" />
                    </Flow.Node>
                </Flow.Nodes>
            </Flow.Viewport>
            <Flow.SelectionBox />
            <Flow.Controls>
                <Flow.ZoomIn />
                <Flow.ZoomOut />
                <Flow.FitView />
                <Flow.ToggleInteractive />
            </Flow.Controls>
            <Flow.MiniMap :width="180" :height="120" />
        </Flow.Root>
    </div>
</template>
