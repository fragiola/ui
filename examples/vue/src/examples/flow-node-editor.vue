<script setup lang="ts">
import {
    createFlowModel,
    type FlowEdge,
    type FlowNode,
    type FlowTypes,
    type Middleware,
    veto,
} from "@fragiola/flow-vue";
import { connection } from "@fragiola/flow-vue/connection";
import { drag } from "@fragiola/flow-vue/drag";
import { reconnection } from "@fragiola/flow-vue/reconnection";
import { selection } from "@fragiola/flow-vue/selection";
import { Flow } from "#/components/ui/flow";

// A node editor composed from the parts: three node types — a source with
// outputs only, a transform with inputs and outputs, a sink with inputs
// only — whose handles are typed ports (`number`, `text`). The rules are a
// middleware on the model: a port joins a port of its own type, an input
// takes one edge, and no edge closes a cycle. While a connection is drawn
// the handle it would end at fills with `ring`, or turns danger when the
// rules refuse it, and the line follows. An edge's ends drag to another
// port (reconnection), its label says what it carries.

type Port = "number" | "text";

interface Types extends FlowTypes {
    readonly nodes: {
        block: {
            label: string;
            kind: "source" | "transform" | "sink";
            inputs: Port[];
            outputs: Port[];
        };
    };
}

const features = [selection(), drag(), connection(), reconnection()] as const;

const portType = (handleId: string | undefined) =>
    handleId?.split("-")[0] as Port | undefined;

function reaches(edges: readonly FlowEdge<Types>[], to: string, from: string) {
    const seen = new Set<string>();
    const queue = [to];
    while (queue.length > 0) {
        const id = queue.shift() as string;
        if (id === from) return true;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const edge of edges)
            if (edge.source === id) queue.push(edge.target);
    }
    return false;
}

const rules: Middleware<Types, typeof features> = (ctx, next) => {
    if (ctx.command !== "edge.add") return next();
    const { source, target, sourceHandle, targetHandle } = ctx.payload;
    if (portType(sourceHandle) !== portType(targetHandle))
        return veto("a port only joins a port of its own type");
    if (source === target || reaches(ctx.state.edges, target, source))
        return veto("that edge would close a cycle");
    if (
        ctx.state.edges.some(
            (edge) =>
                edge.target === target && edge.targetHandle === targetHandle,
        )
    )
        return veto("that input already has an edge");
    return next();
};

function createModel() {
    const model = createFlowModel<Types, typeof features>(
        {
            version: 1,
            nodes: [
                {
                    id: "orders",
                    type: "block",
                    position: { x: 0, y: 40 },
                    data: {
                        label: "Orders",
                        kind: "source",
                        inputs: [],
                        outputs: ["number", "text"],
                    },
                },
                {
                    id: "total",
                    type: "block",
                    position: { x: 240, y: 0 },
                    data: {
                        label: "Sum",
                        kind: "transform",
                        inputs: ["number"],
                        outputs: ["number"],
                    },
                },
                {
                    id: "format",
                    type: "block",
                    position: { x: 240, y: 140 },
                    data: {
                        label: "Format",
                        kind: "transform",
                        inputs: ["number", "text"],
                        outputs: ["text"],
                    },
                },
                {
                    id: "report",
                    type: "block",
                    position: { x: 480, y: 70 },
                    data: {
                        label: "Report",
                        kind: "sink",
                        inputs: ["number", "text"],
                        outputs: [],
                    },
                },
            ],
            edges: [
                {
                    id: "orders-total",
                    source: "orders",
                    sourceHandle: "number-0",
                    target: "total",
                    targetHandle: "number-0",
                },
                {
                    id: "total-report",
                    source: "total",
                    sourceHandle: "number-0",
                    target: "report",
                    targetHandle: "number-0",
                },
            ],
        },
        { features },
    );
    model.use(rules);
    return model;
}

const model = createModel();

// The Nodes' slot gives any node: this flow's are blocks.
const block = (node: FlowNode) => (node as FlowNode<Types>).data;

// The handles of one side, spread along it: `side` is the canvas's own
// (left and right stay put under RTL: the flow is a coordinate space). A
// handle's id says its port's type and its place: `number-0`, `text-1`.
function ports(list: readonly Port[]) {
    return list.map((port, index) => ({
        id: `${port}-${index}`,
        top: `${((index + 1) / (list.length + 1)) * 100}%`,
    }));
}
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <Flow.Root
            :model="model"
            :fit-view="{ padding: 0.15, maxZoom: 1 }"
            aria-label="Report pipeline"
            class="h-[420px]"
        >
            <Flow.Background />
            <Flow.Viewport>
                <Flow.Edges v-slot="{ edge }">
                    <Flow.Edge :edge="edge">
                        <Flow.EdgeHit />
                        <Flow.EdgePath />
                        <Flow.EdgeLabel>{{ portType(edge.sourceHandle) }}</Flow.EdgeLabel>
                        <Flow.ReconnectAnchor end="source" />
                        <Flow.ReconnectAnchor end="target" />
                    </Flow.Edge>
                </Flow.Edges>
                <Flow.Nodes v-slot="{ node }">
                    <Flow.Node :node="node" :aria-label="block(node).label">
                        <span class="font-medium">{{ block(node).label }}</span>
                        <span class="block text-xs text-palette-accent/85">{{
                            [...block(node).inputs, "→", ...block(node).outputs].join(" ")
                        }}</span>
                        <Flow.Handle
                            v-for="port in ports(block(node).inputs)"
                            :key="port.id"
                            type="target"
                            side="left"
                            :handle-id="port.id"
                            :aria-label="`${portType(port.id)} input`"
                            :style="{ top: port.top }"
                        />
                        <Flow.Handle
                            v-for="port in ports(block(node).outputs)"
                            :key="port.id"
                            type="source"
                            side="right"
                            :handle-id="port.id"
                            :aria-label="`${portType(port.id)} output`"
                            :style="{ top: port.top }"
                        />
                    </Flow.Node>
                </Flow.Nodes>
                <Flow.ConnectionLine />
            </Flow.Viewport>
            <Flow.SelectionBox />
            <Flow.Controls>
                <Flow.ZoomIn />
                <Flow.ZoomOut />
                <Flow.FitView />
            </Flow.Controls>
        </Flow.Root>
    </div>
</template>
