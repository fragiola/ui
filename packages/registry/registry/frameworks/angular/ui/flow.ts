import {
    FlowControls,
    FlowFitView,
    FlowToggleInteractive,
    FlowZoomIn,
    FlowZoomOut,
} from "#/ui/flow/controls";
import {
    FlowMiniMap,
    FlowMiniMapMask,
    FlowMiniMapNode,
} from "#/ui/flow/features/minimap";
import { FlowNodeResizer, FlowResizeHandle } from "#/ui/flow/features/resize";
import { FlowGroup, FlowGroupLabel, FlowPanel } from "#/ui/flow/layout";
import {
    FlowBackground,
    FlowConnectionLine,
    FlowEdge,
    FlowEdgeHit,
    FlowEdgeLabel,
    FlowEdgePath,
    FlowEdges,
    FlowEdgeToolbar,
    FlowHandle,
    FlowNode,
    FlowNodes,
    FlowNodesSelection,
    FlowNodeToolbar,
    FlowReconnectAnchor,
    FlowRoot,
    FlowSelectionBox,
    FlowViewport,
} from "#/ui/flow/parts";
import { FlowTemplateSimple } from "#/ui/flow/templates";

// Flow — node-based editors and diagrams (nodes, edges, handles,
// connections, a pannable and zoomable viewport, selection, drag,
// sub-flows, resizing, the keyboard, a minimap) from
// @fragiola/flow-angular, styled by the `graph` family, in Angular (React's:
// ui/flow.tsx). A special component: a styled layer over a published
// package, installed with one command.
//
// One export, `FLOW`, for a component's `imports`: the package's parts
// under React's names (FlowRoot `[fuiFlowRoot]`, FlowViewport,
// FlowBackground, FlowNodes, FlowNode, FlowHandle, FlowEdges, FlowEdge,
// FlowEdgePath, FlowEdgeLabel, FlowConnectionLine, FlowReconnectAnchor,
// FlowControls, FlowZoomIn, FlowZoomOut, FlowFitView, FlowToggleInteractive,
// FlowNodeToolbar, FlowEdgeToolbar, FlowSelectionBox, FlowNodesSelection)
// and its feature entries' (FlowMiniMap, FlowMiniMapNode, FlowMiniMapMask
// from `/minimap`; FlowNodeResizer, FlowResizeHandle from `/resize`), each
// wearing its `graph` member, plus the pieces the package leaves to the
// app: an edge's FlowEdgeHit, a sub-flow's FlowGroup and FlowGroupLabel, a
// FlowPanel over the canvas. The controls are the registry's Button Group
// of icon Clickables. The model, the features, the item templates
// (`flowNodesItem`, `flowEdgesItem`) and the injection functions are the
// package's:
//
//   import { createFlowRef, FlowNodesItemDirective, injectFlow } from "@fragiola/flow-angular";
//   import { selection } from "@fragiola/flow-angular/selection";
//   import { drag } from "@fragiola/flow-angular/drag";
//   import { connection } from "@fragiola/flow-angular/connection";
//
// The selection, drag, connection, reconnection, sub-flows and keyboard
// entries add no part: their states are the core parts' data-* attributes,
// which the `graph` family styles.
//
// FlowTemplateSimple (`[fuiFlowTemplateSimple]`) renders a whole node
// editor from its nodes and edges; the parts are there for the flow that
// outgrows it.

export const FLOW = [
    FlowTemplateSimple,
    FlowRoot,
    FlowViewport,
    FlowBackground,
    FlowNodes,
    FlowNode,
    FlowHandle,
    FlowEdges,
    FlowEdge,
    FlowEdgePath,
    FlowEdgeHit,
    FlowEdgeLabel,
    FlowConnectionLine,
    FlowReconnectAnchor,
    FlowControls,
    FlowZoomIn,
    FlowZoomOut,
    FlowFitView,
    FlowToggleInteractive,
    FlowNodeToolbar,
    FlowEdgeToolbar,
    FlowSelectionBox,
    FlowNodesSelection,
    FlowMiniMap,
    FlowMiniMapNode,
    FlowMiniMapMask,
    FlowNodeResizer,
    FlowResizeHandle,
    FlowGroup,
    FlowGroupLabel,
    FlowPanel,
] as const;
