<script setup lang="ts">
import type {
    FitViewPayload,
    FlowFeatures,
    FlowNode,
} from "@fragiola/flow-vue";
import { connection } from "@fragiola/flow-vue/connection";
import { drag } from "@fragiola/flow-vue/drag";
import { keyboard } from "@fragiola/flow-vue/keyboard";
import { minimap } from "@fragiola/flow-vue/minimap";
import { reconnection } from "@fragiola/flow-vue/reconnection";
import { selection } from "@fragiola/flow-vue/selection";
import { subflows } from "@fragiola/flow-vue/subflows";
import type { VNode } from "vue";
import Background from "./flow-background.vue";
import ConnectionLine from "./flow-connection-line.vue";
import Controls from "./flow-controls.vue";
import EdgeHit from "./flow-edge-hit.vue";
import EdgeLabel from "./flow-edge-label.vue";
import EdgePath from "./flow-edge-path.vue";
import Edge from "./flow-edge.vue";
import Edges from "./flow-edges.vue";
import FitView from "./flow-fit-view.vue";
import GroupLabel from "./flow-group-label.vue";
import Group from "./flow-group.vue";
import Handle from "./flow-handle.vue";
import MiniMap from "./flow-minimap.vue";
import Node from "./flow-node.vue";
import NodesSelection from "./flow-nodes-selection.vue";
import Nodes from "./flow-nodes.vue";
import ReconnectAnchor from "./flow-reconnect-anchor.vue";
import Root from "./flow-root.vue";
import SelectionBox from "./flow-selection-box.vue";
import ToggleInteractive from "./flow-toggle-interactive.vue";
import Viewport from "./flow-viewport.vue";
import ZoomIn from "./flow-zoom-in.vue";
import ZoomOut from "./flow-zoom-out.vue";

// Flow.Template.Simple — a whole node editor in one line, from its nodes
// and edges:
//
//   const NODES = [
//       { id: "start", type: "input", position: { x: 0, y: 0 }, data: { label: "Start" } },
//       { id: "build", type: "step", position: { x: 0, y: 120 }, data: { label: "Build" } },
//       { id: "ship", type: "output", position: { x: 0, y: 240 }, data: { label: "Ship" } },
//   ];
//   const EDGES = [
//       { id: "e1", source: "start", target: "build" },
//       { id: "e2", source: "build", target: "ship", data: { label: "on green" } },
//   ];
//   <Flow.Template.Simple :default-nodes="NODES" :default-edges="EDGES" aria-label="Release" />
//
// The canvas — the dots, the edges (a hit area, the line, the label of an
// edge whose `data.label` is text, the anchors that move its ends), the
// nodes as cards (their `data.label`, or what the `#node` slot draws; a
// target handle on top and a source one at the bottom, an `input` node with
// the source only, an `output` node with the target only, a `group` node a
// dashed region named by its label), the connection line, the box
// selection and the rectangle around the selected nodes — with the
// controls (zoom in, zoom out, fit, lock) and the minimap. Its features,
// unless the app gives its own: selection, drag, connection, reconnection,
// sub-flows, the keyboard and the minimap. It is assembled from the
// `Flow.*` parts and nothing else: a flow that outgrows it (node types of
// its own, handles on other sides, a toolbar) copies this file and edits
// the parts. Other templates are examples to copy, never registry code.
//
// The model: the Root makes it from `default-nodes` and `default-edges`
// (they fall through), read once at mount, and fits the view to them — or
// the app's `model`, `v-model:nodes` / `v-model:edges`, `fit-view` and
// every other Root prop and event fall through to it.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, layout.
// 3. One class, going to the main piece (Root): the palette channel.
//
// React's 7 props, in Vue terms: `default-nodes` and `default-edges` (to
// the Root), the `#node` slot (React's `renderNode`: what a node shows,
// given `{ node }`), `controls` and `minimap` (shown unless false: with
// features of the app's own, the minimap needs `minimap()` among them),
// `aria-label` (the flow's name, "Flow" unless given) and `class` (it
// falls through to the Root, which merges it).
// `features` and `fit-view` are declared for their defaults only: they are
// behaviour, the Root's, as every other prop that falls through.

const DEFAULT_FEATURES = [
    selection(),
    drag(),
    connection(),
    reconnection(),
    subflows(),
    keyboard(),
    minimap(),
] as const;

const props = withDefaults(
    defineProps<{
        /** The zoom, fit and lock buttons (default: shown). */
        controls?: boolean;
        /** The minimap (default: shown; it needs `minimap()` in `features`). */
        minimap?: boolean;
        /** The flow's name (default: "Flow"). */
        ariaLabel?: string;
        /** To the Root (default: selection, drag, connection, reconnection, sub-flows, keyboard, minimap). */
        features?: FlowFeatures;
        /** To the Root (default: fit the nodes). */
        fitView?: boolean | FitViewPayload;
    }>(),
    {
        controls: true,
        minimap: true,
        ariaLabel: "Flow",
        features: undefined,
        fitView: true,
    },
);

defineSlots<{
    /** What a node shows (default: its `data.label` when it is text). */
    node?: (scope: { node: FlowNode }) => VNode[];
}>();

// A node's or an edge's `data.label`, when it is text.
function labelOf(entity: { readonly data?: unknown }): string | undefined {
    const data = entity.data as { readonly label?: unknown } | undefined;
    return typeof data?.label === "string" ? data.label : undefined;
}
</script>

<template>
    <Root
        :features="props.features ?? DEFAULT_FEATURES"
        :fit-view="props.fitView"
        :aria-label="props.ariaLabel"
    >
        <Background />
        <Viewport>
            <!-- an edge: the hit area, the line, its label when its
                 `data.label` is text, and the anchors that move its ends
                 (drawn only with `reconnection()`) -->
            <Edges v-slot="{ edge }">
                <Edge :edge="edge">
                    <EdgeHit />
                    <EdgePath />
                    <EdgeLabel v-if="labelOf(edge) !== undefined">{{ labelOf(edge) }}</EdgeLabel>
                    <ReconnectAnchor end="source" />
                    <ReconnectAnchor end="target" />
                </Edge>
            </Edges>
            <Nodes v-slot="{ node }">
                <Group v-if="node.type === 'group'" :node="node" :aria-label="labelOf(node)">
                    <GroupLabel>
                        <slot name="node" :node="node">{{ labelOf(node) }}</slot>
                    </GroupLabel>
                </Group>
                <Node v-else :node="node" :aria-label="labelOf(node)">
                    <slot name="node" :node="node">{{ labelOf(node) }}</slot>
                    <Handle v-if="node.type !== 'input'" type="target" side="top" aria-label="Input" />
                    <Handle v-if="node.type !== 'output'" type="source" side="bottom" aria-label="Output" />
                </Node>
            </Nodes>
            <NodesSelection aria-label="Selected nodes" />
            <ConnectionLine />
        </Viewport>
        <SelectionBox />
        <Controls v-if="props.controls">
            <ZoomIn />
            <ZoomOut />
            <FitView />
            <ToggleInteractive />
        </Controls>
        <MiniMap v-if="props.minimap" />
    </Root>
</template>
