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
import { selection } from "@fragiola/flow-react/selection";
import { subflows } from "@fragiola/flow-react/subflows";
import { Flow } from "#/components/ui/flow";

// Sub-flows: a node with a `parentId` lives in another one — its position
// relative to it, moving with it, kept inside it (`extent: "parent"`).
// The parents are Groups, dashed regions the size the document gives them,
// drawn before their children; the children are cards. Drag a group and
// its services follow; drag a service and it stops at its group's edge.

interface Types extends FlowTypes {
    readonly nodes: {
        group: { label: string };
        service: { label: string };
    };
}

const features = [selection(), drag(), connection(), subflows()] as const;

const service = (
    id: string,
    label: string,
    parentId: string,
    x: number,
    y: number,
): FlowNodeInput<Types> => ({
    id,
    type: "service",
    parentId,
    extent: "parent",
    position: { x, y },
    data: { label },
});

const NODES: FlowNodeInput<Types>[] = [
    {
        id: "frontend",
        type: "group",
        position: { x: 0, y: 0 },
        width: 230,
        height: 220,
        data: { label: "Frontend" },
    },
    {
        id: "backend",
        type: "group",
        position: { x: 300, y: 0 },
        width: 230,
        height: 220,
        data: { label: "Backend" },
    },
    service("web", "Web app", "frontend", 40, 50),
    service("admin", "Admin", "frontend", 40, 140),
    service("api", "API", "backend", 50, 50),
    service("db", "Database", "backend", 50, 140),
];

const EDGES: FlowEdgeInput<Types>[] = [
    { id: "web-api", source: "web", target: "api" },
    { id: "admin-api", source: "admin", target: "api" },
    { id: "api-db", source: "api", target: "db" },
];

function renderEdge(edge: FlowEdge<Types>) {
    return <Flow.Edge<Types> edge={edge} />;
}

function renderNode(node: FlowNode<Types>) {
    if (node.type === "group") {
        return (
            <Flow.Group<Types> node={node} aria-label={node.data.label}>
                <Flow.GroupLabel>{node.data.label}</Flow.GroupLabel>
            </Flow.Group>
        );
    }
    return (
        <Flow.Node<Types> node={node} aria-label={node.data.label}>
            {node.data.label}
            <Flow.Handle type="target" side="left" aria-label="Input" />
            <Flow.Handle type="source" side="right" aria-label="Output" />
        </Flow.Node>
    );
}

export default function FlowSubFlows() {
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <Flow.Root<Types, typeof features>
                features={features}
                defaultNodes={NODES}
                defaultEdges={EDGES}
                fitView={{ padding: 0.12, maxZoom: 1 }}
                aria-label="Services"
                className="h-[380px]"
            >
                <Flow.Background />
                <Flow.Viewport>
                    <Flow.Edges<Types>>{renderEdge}</Flow.Edges>
                    <Flow.Nodes<Types>>{renderNode}</Flow.Nodes>
                    <Flow.ConnectionLine />
                </Flow.Viewport>
            </Flow.Root>
        </div>
    );
}
