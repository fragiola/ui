import {
    Controls,
    FitView,
    ToggleInteractive,
    ZoomIn,
    ZoomOut,
} from "./controls";
import { MiniMap, MiniMapMask, MiniMapNode } from "./features/minimap";
import { NodeResizer, ResizeHandle } from "./features/resize";
import { Group, GroupLabel, Panel } from "./layout";
import {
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
} from "./parts";
import { Template } from "./templates";

// Flow — node-based editors and diagrams (nodes, edges, handles,
// connections, a pannable and zoomable viewport, selection, drag, sub-flows,
// resizing, the keyboard, a minimap) from @fragiola/flow-vue, styled by the
// `graph` family, in Vue (React's: ui/flow.tsx). A special component: a
// styled layer over a published package, installed with one command.
//
// One export, `Flow`: the package's parts under the same names (Root,
// Viewport, Background, Nodes, Node, Handle, Edges, Edge, EdgePath,
// EdgeLabel, ConnectionLine, Controls, ZoomIn, ZoomOut, FitView,
// ToggleInteractive, NodeToolbar, EdgeToolbar, SelectionBox, NodesSelection,
// ReconnectAnchor) and its feature entries' (MiniMap, MiniMapNode,
// MiniMapMask from `/minimap`; NodeResizer, ResizeHandle from `/resize`),
// each wearing its `graph` member, plus the pieces the package leaves to
// the app: an edge's EdgeHit, a sub-flow's Group and GroupLabel, a Panel
// over the canvas. The controls are the registry's Button Group of icon
// Clickables. The model, the features and the composables are the
// package's:
//
//   import { createFlowRef, useFlow } from "@fragiola/flow-vue";
//   import { selection } from "@fragiola/flow-vue/selection";
//   import { drag } from "@fragiola/flow-vue/drag";
//   import { connection } from "@fragiola/flow-vue/connection";
//
// The selection, drag, connection, reconnection, sub-flows and keyboard
// entries add no part: their states are the core parts' data-* attributes,
// which the `graph` family styles. A Vue template takes no type argument:
// Root, Node, Group and Edge infer the registry from what they are given
// (`features`, `node`, `edge`); the Nodes' and Edges' slots give any node
// and edge.
//
// Flow.Template.Simple renders a whole node editor from its nodes and
// edges; the parts are there for the flow that outgrows it.
//
// See the parts for what each one adds, and families/graph.ts for why it
// looks the way it does.

export const Flow = {
    Template,
    Root,
    Viewport,
    Background,
    Nodes,
    Node,
    Handle,
    Edges,
    Edge,
    EdgePath,
    EdgeHit,
    EdgeLabel,
    ConnectionLine,
    ReconnectAnchor,
    Controls,
    ZoomIn,
    ZoomOut,
    FitView,
    ToggleInteractive,
    NodeToolbar,
    EdgeToolbar,
    SelectionBox,
    NodesSelection,
    MiniMap,
    MiniMapNode,
    MiniMapMask,
    NodeResizer,
    ResizeHandle,
    Group,
    GroupLabel,
    Panel,
};
