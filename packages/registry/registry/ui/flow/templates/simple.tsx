"use client";

import type {
    AnyTypes,
    FlowEdge,
    FlowFeatures,
    FlowNode,
    FlowTypes,
    RootProps,
} from "@fragiola/flow-react";
import { connection } from "@fragiola/flow-react/connection";
import { drag } from "@fragiola/flow-react/drag";
import { keyboard } from "@fragiola/flow-react/keyboard";
import { minimap } from "@fragiola/flow-react/minimap";
import { reconnection } from "@fragiola/flow-react/reconnection";
import { selection } from "@fragiola/flow-react/selection";
import { subflows } from "@fragiola/flow-react/subflows";
import * as React from "react";
import {
    Controls,
    FitView,
    ToggleInteractive,
    ZoomIn,
    ZoomOut,
} from "../controls";
import { MiniMap } from "../features/minimap";
import { Group, GroupLabel } from "../layout";
import {
    Background,
    ConnectionLine,
    Edge,
    EdgeHit,
    EdgeLabel,
    EdgePath,
    Edges,
    Handle,
    Node,
    Nodes,
    NodesSelection,
    ReconnectAnchor,
    Root,
    SelectionBox,
    Viewport,
} from "../parts";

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
//   <Flow.Template.Simple defaultNodes={NODES} defaultEdges={EDGES} aria-label="Release" />
//
// The canvas — the dots, the edges (a hit area, the line, the label of an
// edge whose `data.label` is text, the anchors that move its ends), the
// nodes as cards (their `data.label`, or what `renderNode` draws; a target
// handle on top and a source one at the bottom, an `input` node with the
// source only, an `output` node with the target only, a `group` node a
// dashed region named by its label), the connection line, the box
// selection and the rectangle around the selected nodes — with the
// controls (zoom in, zoom out, fit, lock) and the minimap. Its features,
// unless the app gives its own: selection, drag, connection, reconnection,
// sub-flows, the keyboard and the minimap. It is assembled from the
// `Flow.*` parts and nothing else: a flow that outgrows it (node types of
// its own, handles on other sides, a toolbar) copies this file and edits
// the parts. Other templates are examples to copy, never registry code.
//
// The model: the Root makes it from `defaultNodes` and `defaultEdges`,
// read once at mount, and fits the view to them — or the app's `model`,
// controlled `nodes` / `edges` with their `on*Change`, `fitView` and every
// other Root prop are forwarded.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, layout.
// 3. One className, going to the main piece (Root): the palette channel.
//
// Forbidden: renderEdge / nodeProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 7: defaultNodes, defaultEdges, renderNode,
// controls and minimap (shown unless false: with features of the app's own,
// the minimap needs `minimap()` among them), aria-label (the flow's name,
// "Flow" unless given) and className. Root's own props — model, nodes,
// edges, features, fitView, the engine's options and its callbacks,
// flowRef, … — are behaviour, forwarded via ...props, not template
// configuration. If an eighth is needed, stop and record it.

const DEFAULT_FEATURES = [
    selection(),
    drag(),
    connection(),
    reconnection(),
    subflows(),
    keyboard(),
    minimap(),
] as const;

type SimpleProps<
    T extends FlowTypes = AnyTypes,
    F extends FlowFeatures = typeof DEFAULT_FEATURES,
> = Omit<RootProps<T, F>, "children" | "className" | "aria-label"> & {
    /** What a node shows (default: its `data.label` when it is text). */
    renderNode?: ((node: FlowNode<T>) => React.ReactNode) | undefined;
    /** The zoom, fit and lock buttons (default: shown). */
    controls?: boolean | undefined;
    /** The minimap (default: shown; it needs `minimap()` in `features`). */
    minimap?: boolean | undefined;
    /** The flow's name (default: "Flow"). */
    "aria-label"?: string | undefined;
    /** To the Root: the palette channel. */
    className?: string | undefined;
};

// A node's or an edge's `data.label`, when it is text.
function labelOf(entity: { readonly data?: unknown }): string | undefined {
    const data = entity.data as { readonly label?: unknown } | undefined;
    return typeof data?.label === "string" ? data.label : undefined;
}

function TemplateSimple<
    T extends FlowTypes = AnyTypes,
    const F extends FlowFeatures = typeof DEFAULT_FEATURES,
>({
    renderNode,
    controls = true,
    minimap: showMinimap = true,
    features,
    fitView = true,
    className,
    "aria-label": ariaLabel = "Flow",
    ...props
}: SimpleProps<T, F>) {
    // stable while `renderNode` is: a new function re-renders every node
    const drawNode = React.useCallback(
        (node: FlowNode<T>) => {
            const content = renderNode ? renderNode(node) : labelOf(node);
            if (node.type === "group") {
                return (
                    <Group<T> node={node} aria-label={labelOf(node)}>
                        <GroupLabel>{content}</GroupLabel>
                    </Group>
                );
            }
            return (
                <Node<T> node={node} aria-label={labelOf(node)}>
                    {content}
                    {node.type !== "input" && (
                        <Handle type="target" side="top" aria-label="Input" />
                    )}
                    {node.type !== "output" && (
                        <Handle
                            type="source"
                            side="bottom"
                            aria-label="Output"
                        />
                    )}
                </Node>
            );
        },
        [renderNode],
    );
    return (
        <Root<T, F>
            features={(features ?? DEFAULT_FEATURES) as unknown as F}
            fitView={fitView}
            aria-label={ariaLabel}
            className={className}
            {...props}
        >
            <Background />
            <Viewport>
                <Edges<T>>{drawEdge}</Edges>
                <Nodes<T>>{drawNode}</Nodes>
                <NodesSelection aria-label="Selected nodes" />
                <ConnectionLine />
            </Viewport>
            <SelectionBox />
            {controls && (
                <Controls>
                    <ZoomIn />
                    <ZoomOut />
                    <FitView />
                    <ToggleInteractive />
                </Controls>
            )}
            {showMinimap && <MiniMap />}
        </Root>
    );
}

// An edge: the hit area, the line, its label when its `data.label` is
// text, and the anchors that move its ends (drawn only with
// `reconnection()`). Declared outside the component: a stable function.
function drawEdge<T extends FlowTypes>(edge: FlowEdge<T>) {
    const label = labelOf(edge);
    return (
        <Edge<T> edge={edge}>
            <EdgeHit />
            <EdgePath />
            {label !== undefined && <EdgeLabel>{label}</EdgeLabel>}
            <ReconnectAnchor end="source" />
            <ReconnectAnchor end="target" />
        </Edge>
    );
}

export { TemplateSimple };
