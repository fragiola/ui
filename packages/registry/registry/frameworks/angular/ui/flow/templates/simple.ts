import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    contentChild,
    input,
    TemplateRef,
} from "@angular/core";
import {
    type FitViewPayload,
    type FlowEdgeInput,
    FlowEdgesItemDirective as FlowEdgesItemPrimitive,
    type FlowFeatures,
    type FlowModel,
    type FlowNode,
    type FlowNodeInput,
    FlowNodesItemDirective as FlowNodesItemPrimitive,
    type FlowRef,
} from "@fragiola/flow-angular";
import { connection } from "@fragiola/flow-angular/connection";
import { drag } from "@fragiola/flow-angular/drag";
import { keyboard } from "@fragiola/flow-angular/keyboard";
import { minimap } from "@fragiola/flow-angular/minimap";
import { reconnection } from "@fragiola/flow-angular/reconnection";
import { selection } from "@fragiola/flow-angular/selection";
import { subflows } from "@fragiola/flow-angular/subflows";
import type { cn } from "#/lib/cn";
import {
    FlowControls,
    FlowFitView,
    FlowToggleInteractive,
    FlowZoomIn,
    FlowZoomOut,
} from "#/ui/flow/controls";
import { FlowMiniMap } from "#/ui/flow/features/minimap";
import { FlowGroup, FlowGroupLabel } from "#/ui/flow/layout";
import {
    FlowBackground,
    FlowConnectionLine,
    FlowEdge,
    FlowEdgeHit,
    FlowEdgeLabel,
    FlowEdgePath,
    FlowEdges,
    FlowHandle,
    FlowNode as FlowNodePart,
    FlowNodes,
    FlowNodesSelection,
    FlowReconnectAnchor,
    FlowRoot,
    FlowSelectionBox,
    FlowViewport,
} from "#/ui/flow/parts";

// Flow.Template.Simple — a whole node editor in one element, from its nodes
// and edges, in Angular (React's: ui/flow/templates/simple.tsx):
//
//   readonly nodes: FlowNodeInput[] = [
//       { id: "start", type: "input", position: { x: 0, y: 0 }, data: { label: "Start" } },
//       { id: "build", type: "step", position: { x: 0, y: 120 }, data: { label: "Build" } },
//       { id: "ship", type: "output", position: { x: 0, y: 240 }, data: { label: "Ship" } },
//   ];
//   readonly edges: FlowEdgeInput[] = [
//       { id: "e1", source: "start", target: "build" },
//       { id: "e2", source: "build", target: "ship", data: { label: "on green" } },
//   ];
//   <div fuiFlowTemplateSimple [defaultNodes]="nodes" [defaultEdges]="edges" aria-label="Release"></div>
//
// The canvas — the dots, the edges (a hit area, the line, the label of an
// edge whose `data.label` is text, the anchors that move its ends), the
// nodes as cards (their `data.label`, or what the consumer's
// `<ng-template let-node>` draws — React's `renderNode`; a target handle on
// top and a source one at the bottom, an `input` node with the source
// only, an `output` node with the target only, a `group` node a dashed
// region named by its label), the connection line, the box selection and
// the rectangle around the selected nodes — with the controls (zoom in,
// zoom out, fit, lock) and the minimap. Its features, unless the app gives
// its own: selection, drag, connection, reconnection, sub-flows, the
// keyboard and the minimap. It is assembled from the FLOW parts and
// nothing else: a flow that outgrows it copies this file and edits the
// parts. Other templates are examples to copy, never registry code.
//
// The host is the consumer's element, `display: contents`: the Root is
// rendered inside it, since the template gives the Root's `features` and
// `fitView` defaults of its own, which a composed directive's inputs
// cannot take.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance inputs — no variant, size, color, density, layout.
// 3. One class, going to the main piece (Root): the palette channel.
//
// Ceiling of 7; it uses 7: defaultNodes, defaultEdges, the node template
// (React's renderNode), controls and minimap (shown unless false: with
// features of the app's own, the minimap needs `minimap()` among them),
// aria-label (the flow's name, "Flow" unless given) and class. The Root's
// behaviour the template forwards — model, features, fitView, flowRef — is
// not template configuration.

const DEFAULT_FEATURES = [
    selection(),
    drag(),
    connection(),
    reconnection(),
    subflows(),
    keyboard(),
    minimap(),
] as const;

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The context of the consumer's node template: the node (`let-node`). */
interface NodeTemplateContext {
    readonly $implicit: FlowNode;
}

/**
 * Template.Simple — a whole node editor: give it its nodes and edges, and
 * a size through `class`.
 */
@Component({
    selector: "[fuiFlowTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        FlowEdgesItemPrimitive,
        FlowNodesItemPrimitive,
        FlowRoot,
        FlowBackground,
        FlowViewport,
        FlowEdges,
        FlowEdge,
        FlowEdgeHit,
        FlowEdgePath,
        FlowEdgeLabel,
        FlowReconnectAnchor,
        FlowNodes,
        FlowNodePart,
        FlowHandle,
        FlowGroup,
        FlowGroupLabel,
        FlowNodesSelection,
        FlowConnectionLine,
        FlowSelectionBox,
        FlowControls,
        FlowZoomIn,
        FlowZoomOut,
        FlowFitView,
        FlowToggleInteractive,
        FlowMiniMap,
    ],
    // the name goes to the Root: the consumer's element keeps none
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div fuiFlowRoot [model]="model()" [defaultNodes]="defaultNodes()" [defaultEdges]="defaultEdges()"
            [features]="features() ?? defaultFeatures" [fitView]="fitView()" [flowRef]="flowRef()"
            [attr.aria-label]="ariaLabel()" [class]="userClass()">
            <svg fuiFlowBackground></svg>
            <div fuiFlowViewport>
                <div fuiFlowEdges>
                    <ng-template flowEdgesItem let-edge>
                        <svg:g [fuiFlowEdge]="edge">
                            <svg:path fuiFlowEdgeHit />
                            <svg:path fuiFlowEdgePath />
                            @if (labelOf(edge); as label) {
                                <xhtml:div fuiFlowEdgeLabel>{{ label }}</xhtml:div>
                            }
                            <svg:circle fuiFlowReconnectAnchor end="source" />
                            <svg:circle fuiFlowReconnectAnchor end="target" />
                        </svg:g>
                    </ng-template>
                </div>
                <div fuiFlowNodes>
                    <ng-template flowNodesItem let-node>
                        @if (node.type === "group") {
                            <div [fuiFlowGroup]="node" [attr.aria-label]="labelOf(node)">
                                <span fuiFlowGroupLabel>
                                    @if (nodeTemplate(); as content) {
                                        <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: node }" />
                                    } @else {
                                        {{ labelOf(node) }}
                                    }
                                </span>
                            </div>
                        } @else {
                            <div [fuiFlowNode]="node" [attr.aria-label]="labelOf(node)">
                                @if (nodeTemplate(); as content) {
                                    <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: node }" />
                                } @else {
                                    {{ labelOf(node) }}
                                }
                                @if (node.type !== "input") {
                                    <div fuiFlowHandle type="target" side="top" aria-label="Input"></div>
                                }
                                @if (node.type !== "output") {
                                    <div fuiFlowHandle type="source" side="bottom" aria-label="Output"></div>
                                }
                            </div>
                        }
                    </ng-template>
                </div>
                <div fuiFlowNodesSelection aria-label="Selected nodes"></div>
                <svg fuiFlowConnectionLine></svg>
            </div>
            <div fuiFlowSelectionBox></div>
            @if (controls()) {
                <div fuiFlowControls>
                    <button fuiFlowZoomIn></button>
                    <button fuiFlowZoomOut></button>
                    <button fuiFlowFitView></button>
                    <button fuiFlowToggleInteractive></button>
                </div>
            }
            @if (minimap()) {
                <svg fuiFlowMiniMap></svg>
            }
        </div>
    `,
})
export class FlowTemplateSimple {
    /** The nodes of the model the Root makes (read once). */
    readonly defaultNodes = input<readonly FlowNodeInput[]>();
    /** The edges of the model the Root makes (read once). */
    readonly defaultEdges = input<readonly FlowEdgeInput[]>();
    /** The zoom, fit and lock buttons (default: shown). */
    readonly controls = input(true, { transform: booleanAttribute });
    /** The minimap (default: shown; it needs `minimap()` in `features`). */
    readonly minimap = input(true, { transform: booleanAttribute });
    /** The flow's name (default: "Flow"). */
    readonly ariaLabel = input<string>("Flow", { alias: "aria-label" });
    /** To the Root: the palette channel. */
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** To the Root: a model of the app's (behaviour). */
    // biome-ignore lint/suspicious/noExplicitAny: a model of any registry and features
    readonly model = input<FlowModel<any, any>>();
    /** To the Root (default: selection, drag, connection, reconnection, sub-flows, keyboard, minimap). */
    readonly features = input<FlowFeatures>();
    /** To the Root (default: fit the nodes). */
    readonly fitView = input<boolean | FitViewPayload>(true);
    /** To the Root: access to its model and engine from outside. */
    // biome-ignore lint/suspicious/noExplicitAny: a ref of any registry and features
    readonly flowRef = input<FlowRef<any, any>>();
    /** What a node shows (React's renderNode): the consumer's `<ng-template let-node>`. */
    protected readonly nodeTemplate =
        contentChild<TemplateRef<NodeTemplateContext>>(TemplateRef);
    protected readonly defaultFeatures = DEFAULT_FEATURES;

    /** A node's or an edge's `data.label`, when it is text. */
    protected labelOf(entity: { readonly data?: unknown }): string | undefined {
        const data = entity.data as { readonly label?: unknown } | undefined;
        return typeof data?.label === "string" ? data.label : undefined;
    }
}
