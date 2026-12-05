"use client";

import {
    type AnyTypes,
    type BackgroundProps,
    type ConnectionLineProps,
    type ConnectionLineState,
    type EdgeLabelProps,
    type EdgePathProps,
    type EdgeProps,
    type EdgesProps,
    type EdgeToolbarProps,
    type FlowFeatures,
    Flow as FlowPrimitive,
    type FlowTypes,
    type HandleProps,
    type HandleState,
    type NodeProps,
    type NodesProps,
    type NodesSelectionProps,
    type NodeToolbarProps,
    type ReconnectAnchorProps,
    type RootProps,
    type SelectionBoxProps,
    type ViewportProps,
} from "@fragiola/flow-react";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Flow's parts, styled. The model, the commands, the engine (pan, zoom, the
// measuring, the paths) and the features (selection, drag, connection,
// reconnection, sub-flows, keyboard, resize, minimap) come from
// @fragiola/flow-react; appearance comes from the `graph` family. Each part
// wraps the primitive of the same name and only adds its member's classes —
// `render`, `ref`, handlers, the generic types and the rest pass through
// untouched, and `className` stays a string or a function of the part's
// state.
//
// The package writes no text and sets no role, and neither do these parts
// but where a name is the only reading (the root and a node are groups,
// named by the app). The controls are in ./controls.tsx, the features' parts
// in ./features, the layer's own pieces (Group, GroupLabel, Panel, EdgeHit)
// in ./layout.tsx.
//
// The model API (createFlowModel, createFlowRef, the features, the hooks,
// the path helpers, the types) is not re-exported: it is imported from the
// package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win.
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// The member, the consumer's class, then the danger palette while the
// state refuses a connection — last, so a palette class the consumer gives
// (the palette channel) does not swallow it (families/graph.ts).
function withRefused<State extends { invalid: boolean }>(
    base: string,
    className: ClassName<State>,
): (state: State) => string {
    return (state: State) =>
        cn(
            base,
            typeof className === "function" ? className(state) : className,
            state.invalid && graph.refused(),
        );
}

// The flow: owns the model and the engine, and fills the box it is given
// (a default height until the app gives one). A `group` (the package sets
// no role): name it with `aria-label`. Put the Background, the Viewport and
// the panels (Controls, MiniMap, a Panel) inside. With drag() in its
// `features`, it marks itself `data-draggable` (the nodes' grab cursor): the
// one attribute the layer adds. A `model` of the app's carries its own
// features, which the Root cannot read: give the attribute yourself.
function Root<
    T extends FlowTypes = AnyTypes,
    F extends FlowFeatures = readonly [],
>({ className, ...props }: RootProps<T, F>) {
    const draggable = (props.features ?? []).some(
        (feature) => feature.name === "drag",
    );
    return (
        <FlowPrimitive.Root<T, F>
            data-slot="flow"
            data-draggable={draggable ? "" : undefined}
            role="group"
            className={withClass(graph.root(), className)}
            {...props}
        />
    );
}

// The pattern behind the viewport (`variant`: dots, lines or cross), in
// the palette's `line`. Before the Viewport, inside the Root.
function Background({ className, ...props }: BackgroundProps) {
    return (
        <FlowPrimitive.Background
            data-slot="flow-background"
            aria-hidden
            className={withClass(graph.background(), className)}
            {...props}
        />
    );
}

// The pannable, zoomable layer: the Edges, the Nodes and the
// ConnectionLine inside, in flow coordinates.
function Viewport(props: ViewportProps) {
    return <FlowPrimitive.Viewport data-slot="flow-viewport" {...props} />;
}

// The nodes' layer: `children` renders one node, usually a Node (a stable
// function: declared outside the component).
function Nodes<T extends FlowTypes = AnyTypes>(props: NodesProps<T>) {
    return <FlowPrimitive.Nodes<T> data-slot="flow-nodes" {...props} />;
}

// A node, as a card: a `group` (the package sets no role) — name it with
// `aria-label` when its text does not. Its Handles go inside.
function Node<T extends FlowTypes = AnyTypes>({
    className,
    ...props
}: NodeProps<T>) {
    return (
        <FlowPrimitive.Node<T>
            data-slot="flow-node"
            role="group"
            className={withClass(graph.node(), className)}
            {...props}
        />
    );
}

// A node's connection point (`type`: source or target, `side`: top, right,
// bottom or left — the canvas's own sides, see families/graph.ts). With
// `keyboard()` and `connection()` it takes focus: name it (`aria-label`,
// "Output").
function Handle({ className, ...props }: HandleProps) {
    return (
        <FlowPrimitive.Handle
            data-slot="flow-handle"
            className={withRefused<HandleState>(graph.port(), className)}
            {...props}
        />
    );
}

// The edges' layer: `children` renders one edge, usually an Edge (a stable
// function: declared outside the component).
function Edges<T extends FlowTypes = AnyTypes>(props: EdgesProps<T>) {
    return <FlowPrimitive.Edges<T> data-slot="flow-edges" {...props} />;
}

// An edge, an SVG group. Its children default to a wide transparent hit
// area under the EdgePath (EdgeHit, ./layout.tsx); give your own to draw
// another path, a label or the reconnect anchors.
function Edge<T extends FlowTypes = AnyTypes>({
    className,
    children,
    ...props
}: EdgeProps<T>) {
    return (
        <FlowPrimitive.Edge<T>
            data-slot="flow-edge"
            className={withClass(graph.edge(), className)}
            {...props}
        >
            {children ?? (
                <>
                    <EdgeHit />
                    <EdgePath />
                </>
            )}
        </FlowPrimitive.Edge>
    );
}

// An edge's line: the engine's path for its edge (the enclosing Edge's, or
// `edgeId`).
function EdgePath({ className, ...props }: EdgePathProps) {
    return (
        <FlowPrimitive.EdgePath
            data-slot="flow-edge-path"
            className={withClass(graph.edgePath(), className)}
            {...props}
        />
    );
}

// An edge's hit area: the same path, transparent and wide (the package
// hits the visible stroke only). Before the EdgePath, so it is under it.
function EdgeHit({ className, ...props }: EdgePathProps) {
    return (
        <FlowPrimitive.EdgePath
            data-slot="flow-edge-hit"
            aria-hidden
            className={withClass(graph.edgeHit(), className)}
            {...props}
        />
    );
}

// An edge's label: HTML at the path's label point, in the edges' HTML
// layer.
function EdgeLabel({ className, ...props }: EdgeLabelProps) {
    return (
        <FlowPrimitive.EdgeLabel
            data-slot="flow-edge-label"
            className={withClass(graph.edgeLabel(), className)}
            {...props}
        />
    );
}

// The connection being drawn (`connection()`, `reconnection()`), last in
// the Viewport: rendered only then. A refused drop turns it danger, from
// its state.
function ConnectionLine({ className, ...props }: ConnectionLineProps) {
    return (
        <FlowPrimitive.ConnectionLine
            data-slot="flow-connection-line"
            className={withRefused<ConnectionLineState>(
                graph.connectionLine(),
                className,
            )}
            {...props}
        />
    );
}

// Where an edge's `end` (source or target) is grabbed to move it
// (`reconnection()`), inside its Edge after the path.
function ReconnectAnchor({ className, ...props }: ReconnectAnchorProps) {
    return (
        <FlowPrimitive.ReconnectAnchor
            data-slot="flow-reconnect-anchor"
            className={withClass(graph.reconnectAnchor(), className)}
            {...props}
        />
    );
}

// A node's toolbar, beside it while it is selected (or `open`): put
// buttons in it. Inside its Node, or given a `nodeId` or `nodeIds`.
function NodeToolbar({ className, ...props }: NodeToolbarProps) {
    return (
        <FlowPrimitive.NodeToolbar
            data-slot="flow-node-toolbar"
            className={withClass(graph.toolbar(), className)}
            {...props}
        />
    );
}

// An edge's toolbar, at its label point (or an end, `position`) while it is
// selected (or `open`).
function EdgeToolbar({ className, ...props }: EdgeToolbarProps) {
    return (
        <FlowPrimitive.EdgeToolbar
            data-slot="flow-edge-toolbar"
            className={withClass(graph.toolbar(), className)}
            {...props}
        />
    );
}

// The box selection being drawn (`selection()`), inside the Root outside
// the Viewport: rendered only then.
function SelectionBox({ className, ...props }: SelectionBoxProps) {
    return (
        <FlowPrimitive.SelectionBox
            data-slot="flow-selection-box"
            className={withClass(graph.selectionBox(), className)}
            {...props}
        />
    );
}

// The rectangle around the selected nodes (`selection()`), inside the
// Viewport: it drags them together, and with `keyboard()` takes focus —
// name it (`aria-label`, "Selected nodes").
function NodesSelection({ className, ...props }: NodesSelectionProps) {
    return (
        <FlowPrimitive.NodesSelection
            data-slot="flow-nodes-selection"
            className={withClass(graph.nodesSelection(), className)}
            {...props}
        />
    );
}

export {
    Background,
    ConnectionLine,
    Edge,
    EdgeHit,
    EdgeLabel,
    EdgePath,
    Edges,
    EdgeToolbar,
    Handle,
    Node,
    Nodes,
    NodesSelection,
    NodeToolbar,
    ReconnectAnchor,
    Root,
    SelectionBox,
    Viewport,
    withClass,
};
