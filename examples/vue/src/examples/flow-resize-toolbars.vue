<script setup lang="ts">
import {
    type FlowEdgeInput,
    type FlowNode,
    type FlowNodeInput,
    type FlowTypes,
    useFlowRef,
} from "@fragiola/flow-vue";
import { connection } from "@fragiola/flow-vue/connection";
import { drag } from "@fragiola/flow-vue/drag";
import { resize } from "@fragiola/flow-vue/resize";
import { selection } from "@fragiola/flow-vue/selection";
import { CopyIcon, Trash2Icon } from "@lucide/vue";
import { Clickable } from "#/components/atoms/clickable";
import { Flow } from "#/components/ui/flow";

// Resizing and toolbars: select a note and its resizer appears — a mark
// on each corner, a line along each side — and its toolbar above it, with
// a Duplicate and a Delete button. Select an edge and its toolbar stands at
// its middle. The notes' size is the document's (`width`, `height`), and a
// resize runs `node.resize`; the toolbars' buttons run the model's
// commands through the flow ref (`useFlowRef()`).

interface Types extends FlowTypes {
    readonly nodes: { note: { text: string } };
}

const features = [selection(), drag(), connection(), resize()] as const;

const NODES: FlowNodeInput<Types>[] = [
    {
        id: "idea",
        type: "note",
        position: { x: 0, y: 0 },
        width: 200,
        height: 96,
        selected: true,
        data: { text: "Collect feedback from the beta" },
    },
    {
        id: "plan",
        type: "note",
        position: { x: 300, y: 40 },
        width: 180,
        height: 80,
        data: { text: "Plan the next release" },
    },
];

const EDGES: FlowEdgeInput<Types>[] = [
    { id: "idea-plan", source: "idea", target: "plan" },
];

const flow = useFlowRef<Types, typeof features>();

function duplicate(node: FlowNode) {
    const note = node as FlowNode<Types>;
    flow.value?.model.run("node.add", {
        type: "note",
        position: {
            x: note.position.x + 40,
            y: note.position.y + 140,
        },
        width: note.width,
        height: note.height,
        data: { ...note.data },
    });
}
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <Flow.Root
            :flow-ref="flow"
            :features="features"
            :default-nodes="NODES"
            :default-edges="EDGES"
            :fit-view="{ padding: 0.3, maxZoom: 1 }"
            aria-label="Planning notes"
            class="h-[400px]"
        >
            <Flow.Background />
            <Flow.Viewport>
                <Flow.Edges v-slot="{ edge }">
                    <Flow.Edge :edge="edge">
                        <Flow.EdgeHit />
                        <Flow.EdgePath />
                        <Flow.EdgeToolbar aria-label="Edge actions">
                            <Clickable.Button
                                variant="ghost"
                                size="sm"
                                class="palette-danger"
                                @click="flow.value?.model.run('edge.remove', { edgeId: edge.id })"
                            >
                                <Trash2Icon aria-hidden="true" />
                                Remove
                            </Clickable.Button>
                        </Flow.EdgeToolbar>
                    </Flow.Edge>
                </Flow.Edges>
                <Flow.Nodes v-slot="{ node }">
                    <Flow.Node :node="node" :aria-label="node.data.text">
                        <Flow.NodeResizer v-if="node.selected" :min-width="140" :min-height="64" />
                        <Flow.NodeToolbar aria-label="Note actions">
                            <Clickable.Button variant="ghost" size="sm" @click="duplicate(node)">
                                <CopyIcon aria-hidden="true" />
                                Duplicate
                            </Clickable.Button>
                            <Clickable.Button
                                variant="ghost"
                                size="sm"
                                class="palette-danger"
                                @click="flow.value?.model.run('node.remove', { nodeId: node.id })"
                            >
                                <Trash2Icon aria-hidden="true" />
                                Delete
                            </Clickable.Button>
                        </Flow.NodeToolbar>
                        {{ node.data.text }}
                        <Flow.Handle type="target" side="left" />
                        <Flow.Handle type="source" side="right" />
                    </Flow.Node>
                </Flow.Nodes>
                <Flow.ConnectionLine />
            </Flow.Viewport>
        </Flow.Root>
    </div>
</template>
