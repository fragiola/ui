"use client";

import {
    createFlowModel,
    type FlowEdge,
    type FlowNode,
    type FlowTypes,
    type Middleware,
    veto,
} from "@fragiola/flow-react";
import { connection } from "@fragiola/flow-react/connection";
import { drag } from "@fragiola/flow-react/drag";
import { reconnection } from "@fragiola/flow-react/reconnection";
import { selection } from "@fragiola/flow-react/selection";
import * as React from "react";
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

// The handles of one side, spread along it: `side` is the canvas's own
// (left and right stay put under RTL: the flow is a coordinate space).
function Ports({
    ports,
    type,
}: {
    ports: readonly Port[];
    type: "source" | "target";
}) {
    // a handle's id says its port's type and its place: `number-0`, `text-1`
    const ids = ports.map((port, index) => `${port}-${index}`);
    return ids.map((id, index) => (
        <Flow.Handle
            key={id}
            type={type}
            side={type === "target" ? "left" : "right"}
            handleId={id}
            aria-label={`${portType(id)} ${type === "target" ? "input" : "output"}`}
            style={{ top: `${((index + 1) / (ids.length + 1)) * 100}%` }}
        />
    ));
}

function renderNode(node: FlowNode<Types>) {
    return (
        <Flow.Node<Types> node={node} aria-label={node.data.label}>
            <span className="font-medium">{node.data.label}</span>
            <span className="block text-xs text-palette-accent/85">
                {[...node.data.inputs, "→", ...node.data.outputs].join(" ")}
            </span>
            <Ports ports={node.data.inputs} type="target" />
            <Ports ports={node.data.outputs} type="source" />
        </Flow.Node>
    );
}

function renderEdge(edge: FlowEdge<Types>) {
    return (
        <Flow.Edge<Types> edge={edge}>
            <Flow.EdgeHit />
            <Flow.EdgePath />
            <Flow.EdgeLabel>{portType(edge.sourceHandle)}</Flow.EdgeLabel>
            <Flow.ReconnectAnchor end="source" />
            <Flow.ReconnectAnchor end="target" />
        </Flow.Edge>
    );
}

export default function FlowNodeEditor() {
    const [model] = React.useState(createModel);
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <Flow.Root<Types, typeof features>
                model={model}
                fitView={{ padding: 0.15, maxZoom: 1 }}
                aria-label="Report pipeline"
                className="h-[420px]"
            >
                <Flow.Background />
                <Flow.Viewport>
                    <Flow.Edges<Types>>{renderEdge}</Flow.Edges>
                    <Flow.Nodes<Types>>{renderNode}</Flow.Nodes>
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
    );
}
