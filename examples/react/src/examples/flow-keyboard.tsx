"use client";

import type {
    FlowEdge,
    FlowEdgeInput,
    FlowNode,
    FlowNodeInput,
    FlowTypes,
} from "@fragiola/flow-react";
import { connection } from "@fragiola/flow-react/connection";
import { drag } from "@fragiola/flow-react/drag";
import { keyboard } from "@fragiola/flow-react/keyboard";
import { selection } from "@fragiola/flow-react/selection";
import { Flow } from "#/components/ui/flow";
import { Kbd } from "#/components/ui/kbd";

// The keyboard (`keyboard()`): Tab walks the nodes, their handles and the
// edges, each with the registry's focus ring (an edge draws it as its line
// in `ring`); Enter or Space selects; the arrows move the selection,
// Shift with them by a larger step; Delete removes it; Escape clears it. On
// a focused handle, Enter starts a connection and the arrows pick where it
// ends. Every handle is named, since a screen reader reads a focused one
// by its name.

interface Types extends FlowTypes {
    readonly nodes: { task: { label: string } };
}

const features = [
    selection(),
    drag(),
    connection(),
    keyboard({ step: 10, fastStep: 40 }),
] as const;

const NODES: FlowNodeInput<Types>[] = [
    {
        id: "draft",
        type: "task",
        position: { x: 0, y: 0 },
        data: { label: "Draft" },
    },
    {
        id: "review",
        type: "task",
        position: { x: 220, y: 0 },
        data: { label: "Review" },
    },
    {
        id: "publish",
        type: "task",
        position: { x: 440, y: 0 },
        data: { label: "Publish" },
    },
];

const EDGES: FlowEdgeInput<Types>[] = [
    { id: "draft-review", source: "draft", target: "review" },
];

function renderNode(node: FlowNode<Types>) {
    return (
        <Flow.Node<Types> node={node} aria-label={node.data.label}>
            {node.data.label}
            <Flow.Handle
                type="target"
                side="left"
                aria-label={`${node.data.label} input`}
            />
            <Flow.Handle
                type="source"
                side="right"
                aria-label={`${node.data.label} output`}
            />
        </Flow.Node>
    );
}

function renderEdge(edge: FlowEdge<Types>) {
    return (
        <Flow.Edge<Types>
            edge={edge}
            aria-label={`${edge.source} to ${edge.target}`}
        />
    );
}

const KEYS = [
    ["Tab", "next node, handle or edge"],
    ["Enter", "select, or connect from a handle"],
    ["↑ ↓ ← →", "move"],
    ["Delete", "remove"],
    ["Esc", "clear"],
] as const;

export default function FlowKeyboard() {
    return (
        <div className="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <Flow.Root<Types, typeof features>
                features={features}
                defaultNodes={NODES}
                defaultEdges={EDGES}
                fitView={{ padding: 0.1, maxZoom: 1 }}
                aria-label="Publishing workflow"
                className="h-[260px]"
            >
                <Flow.Background />
                <Flow.Viewport>
                    <Flow.Edges<Types>>{renderEdge}</Flow.Edges>
                    <Flow.Nodes<Types>>{renderNode}</Flow.Nodes>
                    <Flow.NodesSelection aria-label="Selected nodes" />
                    <Flow.ConnectionLine />
                </Flow.Viewport>
            </Flow.Root>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-palette-accent/85">
                {KEYS.map(([key, does]) => (
                    <li key={key} className="flex items-center gap-1.5">
                        <Kbd>{key}</Kbd>
                        {does}
                    </li>
                ))}
            </ul>
        </div>
    );
}
