import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    FlowBackgroundDirective as FlowBackgroundPrimitive,
    FlowConnectionLineDirective as FlowConnectionLinePrimitive,
    FlowEdgeLabelDirective as FlowEdgeLabelPrimitive,
    FlowEdgePathDirective as FlowEdgePathPrimitive,
    FlowEdgeDirective as FlowEdgePrimitive,
    FlowEdgesDirective as FlowEdgesPrimitive,
    FlowEdgeToolbarDirective as FlowEdgeToolbarPrimitive,
    FlowHandleDirective as FlowHandlePrimitive,
    FlowNodeDirective as FlowNodePrimitive,
    FlowNodesDirective as FlowNodesPrimitive,
    FlowNodesSelectionDirective as FlowNodesSelectionPrimitive,
    FlowNodeToolbarDirective as FlowNodeToolbarPrimitive,
    FlowReconnectAnchorDirective as FlowReconnectAnchorPrimitive,
    FlowRootDirective as FlowRootPrimitive,
    FlowSelectionBoxDirective as FlowSelectionBoxPrimitive,
    FlowViewportDirective as FlowViewportPrimitive,
} from "@fragiola/flow-angular";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Flow's parts, styled, in Angular (React's: ui/flow/parts.tsx). The model,
// the commands, the engine (pan, zoom, the measuring, the paths) and the
// features (selection, drag, connection, reconnection, sub-flows, keyboard,
// resize, minimap) come from @fragiola/flow-angular; appearance comes from
// the `graph` family. Each part is a directive on the consumer's own
// element composing the package's directive of the same name
// (`hostDirectives`, its inputs and outputs forwarded) and only adds its
// member's classes, merged with the consumer's `class` by cn().
//
//   <div fuiFlowRoot [features]="features" [defaultNodes]="nodes" aria-label="Pipeline" class="h-96">
//     <svg fuiFlowBackground></svg>
//     <div fuiFlowViewport>
//       <div fuiFlowEdges>
//         <ng-template flowEdgesItem let-edge><svg:g [fuiFlowEdge]="edge"></svg:g></ng-template>
//       </div>
//       <div fuiFlowNodes>
//         <ng-template flowNodesItem let-node>
//           <div [fuiFlowNode]="node">…<div fuiFlowHandle type="source" side="bottom"></div></div>
//         </ng-template>
//       </div>
//       <svg fuiFlowConnectionLine></svg>
//     </div>
//   </div>
//
// React's Nodes and Edges children functions are the package's own item
// templates (`<ng-template flowNodesItem let-node>`, `flowEdgesItem`,
// typed by the model with `[flowNodesItem]="model"`): they render no
// element, so there is nothing to style. A part's state is the package's
// `data-*` attributes, which the family reads; the one state the layer
// reads itself — a refused connection on Handle and ConnectionLine — is
// read from the package's directive.
//
// The package writes no text and sets no role, and neither do these parts
// but where a name is the only reading (the root and a node are groups,
// named by the app). The controls are in ./controls.ts, the features' parts
// in ./features, the layer's own pieces (Group, GroupLabel, Panel) in
// ./layout.ts.
//
// The model API (createFlowModel, createFlowRef, injectFlow, the features,
// the injection functions, the path helpers, the types) is not re-exported:
// it is imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

// A part's class: the member's classes in front of the consumer's, and cn
// lets the consumer's win — how every part here merges them, for a part of
// the app's that wears a member too.
function withClass(base: string, className?: ClassValue): string {
    return cn(base, className);
}

/** A part's class: its member's (`own`) merged with the consumer's. */
@Directive()
abstract class FlowPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: string;
    protected readonly classes = computed(() =>
        withClass(this.own, this.userClass()),
    );
}

/** The engine's options and the model's inputs the root forwards (React's RootProps). */
const ROOT_INPUTS = [
    "model",
    "defaultNodes",
    "defaultEdges",
    "nodes",
    "edges",
    "features",
    "createId",
    "defaultEdgeOptions",
    "viewport",
    "defaultViewport",
    "fitView",
    "flowRef",
    "minZoom",
    "maxZoom",
    "translateExtent",
    "panOnDrag",
    "panOnScroll",
    "zoomOnScroll",
    "zoomOnPinch",
    "zoomOnDoubleClick",
    "zoomStep",
    "interactive",
    "onlyRenderVisible",
    "pathOptions",
    "autoPan",
    "panActivationKey",
    "panOnScrollMode",
    "panOnScrollSpeed",
    "zoomActivationKey",
    "easing",
    "nodeOrigin",
    "nodeExtent",
    "elevateNodesOnSelect",
    "elevateEdgesOnSelect",
    "zIndexMode",
    "paneClickDistance",
    "nodeClickDistance",
    "preventScrolling",
    "nodesFocusable",
    "edgesFocusable",
];

/** The root's events (React's `on*` callbacks), two-way changes included. */
const ROOT_OUTPUTS = [
    "nodesChange",
    "edgesChange",
    "viewportChange",
    "viewportMove",
    "moveStart",
    "moveEnd",
    "init",
    "nodeClick",
    "nodeDoubleClick",
    "nodeContextMenu",
    "edgeClick",
    "edgeDoubleClick",
    "edgeContextMenu",
    "paneClick",
    "paneDoubleClick",
    "paneContextMenu",
    "selectionContextMenu",
    "selectionStart",
    "selectionEnd",
    "nodeDragStart",
    "nodesMove",
    "nodeDragCancel",
    "selectionDragStart",
    "selectionDrag",
    "selectionDragStop",
    "connectStart",
    "connectTarget",
    "connect",
    "connectCancel",
    "reconnectStart",
    "reconnect",
    "reconnectCancel",
    "resizeStart",
    "resizeEnd",
    "resizeCancel",
    "delete",
];

/**
 * Root — the flow: owns the model and the engine, and fills the box it is
 * given (a default height until the app gives one). A `group` (the package
 * sets no role): name it with `aria-label`. Put the Background, the
 * Viewport and the panels (Controls, MiniMap, a Panel) inside. With drag()
 * in its `features`, it marks itself `data-draggable` (the nodes' grab
 * cursor): the one attribute the layer adds. A `model` of the app's
 * carries its own features, which the Root cannot read: give the attribute
 * yourself. `#flow="flowRoot"` reaches the package's root (its model, its
 * engine, its state).
 */
@Directive({
    selector: "[fuiFlowRoot]",
    hostDirectives: [
        {
            directive: FlowRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: {
        "data-slot": "flow",
        role: "group",
        "[attr.data-draggable]": "draggable() ? '' : null",
        "[class]": "classes()",
    },
})
export class FlowRoot extends FlowPart {
    protected readonly own = graph.root();
    readonly #root = inject(FlowRootPrimitive);
    protected readonly draggable = computed(() =>
        (this.#root.features() ?? []).some(
            (feature) => feature.name === "drag",
        ),
    );
}

/**
 * Background — the pattern behind the viewport (`variant`: dots, lines or
 * cross), in the palette's `line`, on the consumer's `<svg>`. Before the
 * Viewport, inside the Root.
 */
@Directive({
    selector: "[fuiFlowBackground]",
    hostDirectives: [
        {
            directive: FlowBackgroundPrimitive,
            inputs: ["variant", "gap", "size", "offset"],
        },
    ],
    host: {
        "data-slot": "flow-background",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
})
export class FlowBackground extends FlowPart {
    protected readonly own = graph.background();
}

/**
 * Viewport — the pannable, zoomable layer: the Edges, the Nodes and the
 * ConnectionLine inside, in flow coordinates.
 */
@Directive({
    selector: "[fuiFlowViewport]",
    hostDirectives: [FlowViewportPrimitive],
    host: { "data-slot": "flow-viewport" },
})
export class FlowViewport {}

/**
 * Nodes — the nodes' layer: its `<ng-template flowNodesItem let-node>`
 * (the package's) renders one node, usually a Node.
 */
@Directive({
    selector: "[fuiFlowNodes]",
    hostDirectives: [FlowNodesPrimitive],
    host: { "data-slot": "flow-nodes" },
})
export class FlowNodes {}

/**
 * Node — a node, as a card (`[fuiFlowNode]="node"`, the one its item
 * template gives): a `group` (the package sets no role) — name it with
 * `aria-label` when its text does not. Its Handles go inside.
 */
@Directive({
    selector: "[fuiFlowNode]",
    hostDirectives: [
        { directive: FlowNodePrimitive, inputs: ["flowNode: fuiFlowNode"] },
    ],
    host: { "data-slot": "flow-node", role: "group", "[class]": "classes()" },
})
export class FlowNode extends FlowPart {
    protected readonly own = graph.node();
}

/**
 * Handle — a node's connection point (`type`: source or target, `side`:
 * top, right, bottom or left — the canvas's own sides, see
 * families/graph.ts). With `keyboard()` and `connection()` it takes focus:
 * name it (`aria-label`, "Output").
 *
 * The member, the consumer's class, then the danger palette while the
 * state refuses a connection — last, so a palette class the consumer gives
 * (the palette channel) does not swallow it (families/graph.ts).
 */
@Directive({
    selector: "[fuiFlowHandle]",
    hostDirectives: [
        {
            directive: FlowHandlePrimitive,
            inputs: [
                "type",
                "side",
                "handleId",
                "connectable",
                "connectableStart",
                "connectableEnd",
                "nodeId",
            ],
        },
    ],
    host: { "data-slot": "flow-handle", "[class]": "refusedClasses()" },
})
export class FlowHandle extends FlowPart {
    protected readonly own = graph.port();
    readonly #primitive = inject(FlowHandlePrimitive);
    protected readonly refusedClasses = computed(() =>
        cn(this.classes(), this.#primitive.state()?.invalid && graph.refused()),
    );
}

/**
 * Edges — the edges' layer: its `<ng-template flowEdgesItem let-edge>`
 * (the package's) draws one edge, usually an Edge.
 */
@Directive({
    selector: "[fuiFlowEdges]",
    hostDirectives: [FlowEdgesPrimitive],
    host: { "data-slot": "flow-edges" },
})
export class FlowEdges {}

/**
 * EdgePath — an edge's line, on the consumer's `<svg:path>`: the engine's
 * path for its edge (the enclosing Edge's, or `edgeId`).
 */
@Directive({
    selector: "[fuiFlowEdgePath]",
    hostDirectives: [{ directive: FlowEdgePathPrimitive, inputs: ["edgeId"] }],
    host: { "data-slot": "flow-edge-path", "[class]": "classes()" },
})
export class FlowEdgePath extends FlowPart {
    protected readonly own = graph.edgePath();
}

/**
 * EdgeHit — an edge's hit area: the same path, transparent and wide (the
 * package hits the visible stroke only). Before the EdgePath, so it is
 * under it.
 */
@Directive({
    selector: "[fuiFlowEdgeHit]",
    hostDirectives: [{ directive: FlowEdgePathPrimitive, inputs: ["edgeId"] }],
    host: {
        "data-slot": "flow-edge-hit",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
})
export class FlowEdgeHit extends FlowPart {
    protected readonly own = graph.edgeHit();
}

/**
 * Edge — an edge, on the consumer's SVG group (`<svg:g [fuiFlowEdge]="edge">`,
 * the one its item template gives). Its content defaults to a wide
 * transparent hit area under the EdgePath (EdgeHit); give your own to draw
 * another path, a label or the reconnect anchors.
 */
@Component({
    selector: "[fuiFlowEdge]",
    imports: [FlowEdgeHit, FlowEdgePath],
    hostDirectives: [
        { directive: FlowEdgePrimitive, inputs: ["flowEdge: fuiFlowEdge"] },
    ],
    host: { "data-slot": "flow-edge", "[class]": "classes()" },
    template: `<ng-content><svg:path fuiFlowEdgeHit /><svg:path fuiFlowEdgePath /></ng-content>`,
})
export class FlowEdge extends FlowPart {
    protected readonly own = graph.edge();
}

/**
 * EdgeLabel — an edge's label: HTML at the path's label point, in the
 * edges' HTML layer, on the consumer's `<xhtml:div>` inside its Edge (the
 * edge is SVG, the label HTML).
 */
@Directive({
    selector: "[fuiFlowEdgeLabel]",
    hostDirectives: [{ directive: FlowEdgeLabelPrimitive, inputs: ["edgeId"] }],
    host: { "data-slot": "flow-edge-label", "[class]": "classes()" },
})
export class FlowEdgeLabel extends FlowPart {
    protected readonly own = graph.edgeLabel();
}

/**
 * ConnectionLine — the connection being drawn (`connection()`,
 * `reconnection()`), on the consumer's `<svg>`, last in the Viewport:
 * rendered only then. A refused drop turns it danger, from its state.
 */
@Directive({
    selector: "[fuiFlowConnectionLine]",
    hostDirectives: [FlowConnectionLinePrimitive],
    host: {
        "data-slot": "flow-connection-line",
        "[class]": "refusedClasses()",
    },
})
export class FlowConnectionLine extends FlowPart {
    protected readonly own = graph.connectionLine();
    readonly #line = inject(FlowConnectionLinePrimitive);
    protected readonly refusedClasses = computed(() =>
        cn(this.classes(), this.#line.state()?.invalid && graph.refused()),
    );
}

/**
 * ReconnectAnchor — where an edge's `end` (source or target) is grabbed to
 * move it (`reconnection()`), on the consumer's `<svg:circle>` inside its
 * Edge after the path.
 */
@Directive({
    selector: "[fuiFlowReconnectAnchor]",
    hostDirectives: [
        {
            directive: FlowReconnectAnchorPrimitive,
            inputs: ["end", "edgeId"],
        },
    ],
    host: { "data-slot": "flow-reconnect-anchor", "[class]": "classes()" },
})
export class FlowReconnectAnchor extends FlowPart {
    protected readonly own = graph.reconnectAnchor();
}

/**
 * NodeToolbar — a node's toolbar, beside it while it is selected (or
 * `open`): put buttons in it. Inside its Node, or given a `nodeId` or
 * `nodeIds`.
 */
@Directive({
    selector: "[fuiFlowNodeToolbar]",
    hostDirectives: [
        {
            directive: FlowNodeToolbarPrimitive,
            inputs: ["nodeId", "nodeIds", "side", "align", "offset", "open"],
        },
    ],
    host: { "data-slot": "flow-node-toolbar", "[class]": "classes()" },
})
export class FlowNodeToolbar extends FlowPart {
    protected readonly own = graph.toolbar();
}

/**
 * EdgeToolbar — an edge's toolbar, at its label point (or an end,
 * `position`) while it is selected (or `open`), on the consumer's
 * `<xhtml:div>` inside its Edge.
 */
@Directive({
    selector: "[fuiFlowEdgeToolbar]",
    hostDirectives: [
        {
            directive: FlowEdgeToolbarPrimitive,
            inputs: [
                "edgeId",
                "position",
                "point",
                "offset",
                "alignX",
                "alignY",
                "open",
            ],
        },
    ],
    host: { "data-slot": "flow-edge-toolbar", "[class]": "classes()" },
})
export class FlowEdgeToolbar extends FlowPart {
    protected readonly own = graph.toolbar();
}

/**
 * SelectionBox — the box selection being drawn (`selection()`), inside the
 * Root outside the Viewport: rendered only then.
 */
@Directive({
    selector: "[fuiFlowSelectionBox]",
    hostDirectives: [FlowSelectionBoxPrimitive],
    host: { "data-slot": "flow-selection-box", "[class]": "classes()" },
})
export class FlowSelectionBox extends FlowPart {
    protected readonly own = graph.selectionBox();
}

/**
 * NodesSelection — the rectangle around the selected nodes (`selection()`),
 * inside the Viewport: it drags them together, and with `keyboard()` takes
 * focus — name it (`aria-label`, "Selected nodes").
 */
@Directive({
    selector: "[fuiFlowNodesSelection]",
    hostDirectives: [FlowNodesSelectionPrimitive],
    host: { "data-slot": "flow-nodes-selection", "[class]": "classes()" },
})
export class FlowNodesSelection extends FlowPart {
    protected readonly own = graph.nodesSelection();
}

export { withClass };
