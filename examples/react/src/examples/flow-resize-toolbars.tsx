"use client";

import {
    type FlowEdge,
    type FlowEdgeInput,
    type FlowNode,
    type FlowNodeInput,
    type FlowTypes,
    useFlow,
} from "@fragiola/flow-react";
import { connection } from "@fragiola/flow-react/connection";
import { drag } from "@fragiola/flow-react/drag";
import { resize } from "@fragiola/flow-react/resize";
import { selection } from "@fragiola/flow-react/selection";
import { CopyIcon, Trash2Icon } from "lucide-react";
import { Clickable } from "#/components/atoms/clickable";
import { Flow } from "#/components/ui/flow";

// Resizing and toolbars: select a note and its resizer appears — a mark
// on each corner, a line along each side — and its toolbar above it, with
// a Duplicate and a Delete button. Select an edge and its toolbar stands at
// its middle. The notes' size is the document's (`width`, `height`), and a
// resize runs `node.resize`; the toolbars' buttons run the model's
// commands through `useFlow()`.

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

function NoteToolbar({ node }: { node: FlowNode<Types> }) {
    const { model } = useFlow<Types, typeof features>();
    return (
        <Flow.NodeToolbar aria-label="Note actions">
            <Clickable.Button
                variant="ghost"
                size="sm"
                onClick={() =>
                    model.run("node.add", {
                        type: "note",
                        position: {
                            x: node.position.x + 40,
                            y: node.position.y + 140,
                        },
                        width: node.width,
                        height: node.height,
                        data: { ...node.data },
                    })
                }
            >
                <CopyIcon aria-hidden />
                Duplicate
            </Clickable.Button>
            <Clickable.Button
                variant="ghost"
                size="sm"
                className="palette-danger"
                onClick={() => model.run("node.remove", { nodeId: node.id })}
            >
                <Trash2Icon aria-hidden />
                Delete
            </Clickable.Button>
        </Flow.NodeToolbar>
    );
}

function renderNode(node: FlowNode<Types>) {
    return (
        <Flow.Node<Types> node={node} aria-label={node.data.text}>
            {node.selected && (
                <Flow.NodeResizer minWidth={140} minHeight={64} />
            )}
            <NoteToolbar node={node} />
            {node.data.text}
            <Flow.Handle type="target" side="left" />
            <Flow.Handle type="source" side="right" />
        </Flow.Node>
    );
}

function EdgeActions({ edgeId }: { edgeId: string }) {
    const { model } = useFlow<Types, typeof features>();
    return (
        <Flow.EdgeToolbar aria-label="Edge actions">
            <Clickable.Button
                variant="ghost"
                size="sm"
                className="palette-danger"
                onClick={() => model.run("edge.remove", { edgeId })}
            >
                <Trash2Icon aria-hidden />
                Remove
            </Clickable.Button>
        </Flow.EdgeToolbar>
    );
}

function renderEdge(edge: FlowEdge<Types>) {
    return (
        <Flow.Edge<Types> edge={edge}>
            <Flow.EdgeHit />
            <Flow.EdgePath />
            <EdgeActions edgeId={edge.id} />
        </Flow.Edge>
    );
}

export default function FlowResizeToolbars() {
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <Flow.Root<Types, typeof features>
                features={features}
                defaultNodes={NODES}
                defaultEdges={EDGES}
                fitView={{ padding: 0.3, maxZoom: 1 }}
                aria-label="Planning notes"
                className="h-[400px]"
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
