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
import { minimap } from "@fragiola/flow-react/minimap";
import { reconnection } from "@fragiola/flow-react/reconnection";
import { resize } from "@fragiola/flow-react/resize";
import { selection } from "@fragiola/flow-react/selection";
import { subflows } from "@fragiola/flow-react/subflows";
import { CopyIcon, Trash2Icon } from "lucide-react";
import { Clickable } from "#/components/atoms/clickable";
import { Flow } from "#/components/ui/flow";

// Every part and state composed by hand, every feature installed: two
// selected nodes inside the selection rectangle (one with its resizer and
// its toolbar open), a selected edge with its label, its anchors and its
// toolbar, an animated edge, a group with a child, a node that cannot be
// connected (its handles show no aiming cursor), the controls with the lock,
// the minimap and a Panel. Drag from a handle to see the connection line
// (dashed, solid over a valid handle; a handle on the same node is
// refused: danger), draw a box with Shift, move an edge's end, Tab through
// the flow.

interface Types extends FlowTypes {
    readonly nodes: {
        card: { label: string };
        group: { label: string };
    };
}

const features = [
    selection(),
    drag(),
    connection(),
    reconnection(),
    subflows(),
    resize(),
    keyboard(),
    minimap(),
] as const;

const NODES: FlowNodeInput<Types>[] = [
    {
        id: "a",
        type: "card",
        position: { x: 0, y: 0 },
        width: 160,
        height: 64,
        selected: true,
        data: { label: "Selected, resizable" },
    },
    {
        id: "b",
        type: "card",
        position: { x: 230, y: 20 },
        selected: true,
        data: { label: "Selected too" },
    },
    {
        id: "c",
        type: "card",
        position: { x: 0, y: 170 },
        connectable: false,
        data: { label: "Not connectable" },
    },
    {
        id: "g",
        type: "group",
        position: { x: 220, y: 140 },
        width: 220,
        height: 150,
        data: { label: "Group" },
    },
    {
        id: "d",
        type: "card",
        parentId: "g",
        extent: "parent",
        position: { x: 30, y: 60 },
        data: { label: "Child" },
    },
];

const EDGES: FlowEdgeInput<Types>[] = [
    {
        id: "a-b",
        source: "a",
        target: "b",
        selected: true,
        data: { label: "selected" },
    },
    { id: "a-c", source: "a", target: "c", animated: true },
    { id: "b-d", source: "b", target: "d" },
];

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
            {node.id === "a" && (
                <Flow.NodeResizer minWidth={120} minHeight={48} />
            )}
            {node.id === "a" && (
                <Flow.NodeToolbar aria-label="Node actions" open>
                    <Clickable.Button
                        variant="ghost"
                        size="sm"
                        aria-label="Duplicate"
                        shape="square"
                    >
                        <CopyIcon aria-hidden />
                    </Clickable.Button>
                    <Clickable.Button
                        variant="ghost"
                        size="sm"
                        shape="square"
                        aria-label="Delete"
                        className="palette-danger"
                    >
                        <Trash2Icon aria-hidden />
                    </Clickable.Button>
                </Flow.NodeToolbar>
            )}
            {node.data.label}
            <Flow.Handle type="target" side="top" aria-label="Input" />
            <Flow.Handle type="source" side="bottom" aria-label="Output" />
        </Flow.Node>
    );
}

function renderEdge(edge: FlowEdge<Types>) {
    const label = (edge.data as { label?: string } | undefined)?.label;
    return (
        <Flow.Edge<Types>
            edge={edge}
            aria-label={`${edge.source} to ${edge.target}`}
        >
            <Flow.EdgeHit />
            <Flow.EdgePath />
            {label && <Flow.EdgeLabel>{label}</Flow.EdgeLabel>}
            <Flow.ReconnectAnchor end="source" />
            <Flow.ReconnectAnchor end="target" />
            {edge.id === "a-b" && (
                <Flow.EdgeToolbar aria-label="Edge actions" position="target">
                    <Clickable.Button variant="ghost" size="sm">
                        Edit
                    </Clickable.Button>
                </Flow.EdgeToolbar>
            )}
        </Flow.Edge>
    );
}

export default function FlowParts() {
    return (
        <div className="flex w-[56rem] max-w-full flex-col gap-6">
            <Flow.Root<Types, typeof features>
                features={features}
                defaultNodes={NODES}
                defaultEdges={EDGES}
                fitView={{ padding: 0.2, maxZoom: 1 }}
                aria-label="Every part"
                className="h-[520px]"
            >
                <Flow.Background />
                <Flow.Viewport>
                    <Flow.Edges<Types>>{renderEdge}</Flow.Edges>
                    <Flow.Nodes<Types>>{renderNode}</Flow.Nodes>
                    <Flow.NodesSelection aria-label="Selected nodes" />
                    <Flow.ConnectionLine />
                </Flow.Viewport>
                <Flow.SelectionBox />
                <Flow.Panel>
                    <p className="font-medium">Panel</p>
                    <p className="text-xs text-palette-accent/85">
                        A press here pans nothing.
                    </p>
                </Flow.Panel>
                <Flow.Controls>
                    <Flow.ZoomIn />
                    <Flow.ZoomOut />
                    <Flow.FitView />
                    <Flow.ToggleInteractive />
                </Flow.Controls>
                <Flow.MiniMap />
            </Flow.Root>
            <Flow.Root<Types, typeof features>
                features={features}
                defaultNodes={NODES}
                defaultEdges={EDGES}
                fitView={{ padding: 0.2, maxZoom: 1 }}
                aria-label="Every part, a palette swap"
                className="palette-surface-blue h-72"
            >
                <Flow.Background variant="cross" />
                <Flow.Viewport>
                    <Flow.Edges<Types>>{renderEdge}</Flow.Edges>
                    <Flow.Nodes<Types>>{renderNode}</Flow.Nodes>
                </Flow.Viewport>
            </Flow.Root>
        </div>
    );
}
