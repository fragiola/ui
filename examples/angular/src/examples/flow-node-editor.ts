import { Component } from "@angular/core";
import {
    createFlowModel,
    type FlowEdge,
    FlowEdgesItemDirective,
    FlowNodesItemDirective,
    type FlowTypes,
    type Middleware,
    veto,
} from "@fragiola/flow-angular";
import { connection } from "@fragiola/flow-angular/connection";
import { drag } from "@fragiola/flow-angular/drag";
import { reconnection } from "@fragiola/flow-angular/reconnection";
import { selection } from "@fragiola/flow-angular/selection";
import { FLOW } from "#/components/ui/flow";

// A node editor composed from the parts: three node types — a source with
// outputs only, a transform with inputs and outputs, a sink with inputs
// only — whose handles are typed ports (`number`, `text`). The rules are a
// middleware on the model: a port joins a port of its own type, an input
// takes one edge, and no edge closes a cycle. While a connection is drawn
// the handle it would end at fills with `ring`, or turns danger when the
// rules refuse it, and the line follows. An edge's ends drag to another
// port (reconnection), its label says what it carries.

type Port = "number" | "text";

interface Types extends FlowTypes {
    readonly nodes: {
        block: {
            label: string;
            kind: "source" | "transform" | "sink";
            inputs: Port[];
            outputs: Port[];
        };
    };
}

const features = [selection(), drag(), connection(), reconnection()] as const;

const portType = (handleId: string | undefined) =>
    handleId?.split("-")[0] as Port | undefined;

function reaches(edges: readonly FlowEdge<Types>[], to: string, from: string) {
    const seen = new Set<string>();
    const queue = [to];
    while (queue.length > 0) {
        const id = queue.shift() as string;
        if (id === from) return true;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const edge of edges)
            if (edge.source === id) queue.push(edge.target);
    }
    return false;
}

const rules: Middleware<Types, typeof features> = (ctx, next) => {
    if (ctx.command !== "edge.add") return next();
    const { source, target, sourceHandle, targetHandle } = ctx.payload;
    if (portType(sourceHandle) !== portType(targetHandle))
        return veto("a port only joins a port of its own type");
    if (source === target || reaches(ctx.state.edges, target, source))
        return veto("that edge would close a cycle");
    if (
        ctx.state.edges.some(
            (edge) =>
                edge.target === target && edge.targetHandle === targetHandle,
        )
    )
        return veto("that input already has an edge");
    return next();
};

function createModel() {
    const model = createFlowModel<Types, typeof features>(
        {
            version: 1,
            nodes: [
                {
                    id: "orders",
                    type: "block",
                    position: { x: 0, y: 40 },
                    data: {
                        label: "Orders",
                        kind: "source",
                        inputs: [],
                        outputs: ["number", "text"],
                    },
                },
                {
                    id: "total",
                    type: "block",
                    position: { x: 240, y: 0 },
                    data: {
                        label: "Sum",
                        kind: "transform",
                        inputs: ["number"],
                        outputs: ["number"],
                    },
                },
                {
                    id: "format",
                    type: "block",
                    position: { x: 240, y: 140 },
                    data: {
                        label: "Format",
                        kind: "transform",
                        inputs: ["number", "text"],
                        outputs: ["text"],
                    },
                },
                {
                    id: "report",
                    type: "block",
                    position: { x: 480, y: 70 },
                    data: {
                        label: "Report",
                        kind: "sink",
                        inputs: ["number", "text"],
                        outputs: [],
                    },
                },
            ],
            edges: [
                {
                    id: "orders-total",
                    source: "orders",
                    sourceHandle: "number-0",
                    target: "total",
                    targetHandle: "number-0",
                },
                {
                    id: "total-report",
                    source: "total",
                    sourceHandle: "number-0",
                    target: "report",
                    targetHandle: "number-0",
                },
            ],
        },
        { features },
    );
    model.use(rules);
    return model;
}

@Component({
    selector: "example-flow-node-editor",
    imports: [FLOW, FlowEdgesItemDirective, FlowNodesItemDirective],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiFlowRoot [model]="model" [fitView]="{ padding: 0.15, maxZoom: 1 }" aria-label="Report pipeline"
                class="h-[420px]">
                <svg fuiFlowBackground></svg>
                <div fuiFlowViewport>
                    <div fuiFlowEdges>
                        <ng-template [flowEdgesItem]="model" let-edge>
                            <svg:g [fuiFlowEdge]="edge">
                                <svg:path fuiFlowEdgeHit />
                                <svg:path fuiFlowEdgePath />
                                <xhtml:div fuiFlowEdgeLabel>{{ portType(edge.sourceHandle) }}</xhtml:div>
                                <svg:circle fuiFlowReconnectAnchor end="source" />
                                <svg:circle fuiFlowReconnectAnchor end="target" />
                            </svg:g>
                        </ng-template>
                    </div>
                    <div fuiFlowNodes>
                        <ng-template [flowNodesItem]="model" let-node>
                            <div [fuiFlowNode]="node" [attr.aria-label]="node.data.label">
                                <span class="font-medium">{{ node.data.label }}</span>
                                <span class="block text-xs text-palette-accent/85">{{ ports(node.data.inputs, node.data.outputs) }}</span>
                                <!-- the handles of one side, spread along it: \`side\` is the canvas's own
                                     (left and right stay put under RTL: the flow is a coordinate space);
                                     a handle's id says its port's type and its place: \`number-0\`, \`text-1\` -->
                                @for (port of node.data.inputs; track $index) {
                                    <div fuiFlowHandle type="target" side="left" [handleId]="port + '-' + $index"
                                        [attr.aria-label]="port + ' input'" [style.top]="placeOf($index, $count)"></div>
                                }
                                @for (port of node.data.outputs; track $index) {
                                    <div fuiFlowHandle type="source" side="right" [handleId]="port + '-' + $index"
                                        [attr.aria-label]="port + ' output'" [style.top]="placeOf($index, $count)"></div>
                                }
                            </div>
                        </ng-template>
                    </div>
                    <svg fuiFlowConnectionLine></svg>
                </div>
                <div fuiFlowSelectionBox></div>
                <div fuiFlowControls>
                    <button fuiFlowZoomIn></button>
                    <button fuiFlowZoomOut></button>
                    <button fuiFlowFitView></button>
                </div>
            </div>
        </div>
    `,
})
export default class FlowNodeEditor {
    protected readonly model = createModel();
    protected readonly portType = portType;

    protected ports(inputs: readonly Port[], outputs: readonly Port[]) {
        return [...inputs, "→", ...outputs].join(" ");
    }

    /** A handle's place along its side, its ports spread evenly. */
    protected placeOf(index: number, count: number) {
        return `${((index + 1) / (count + 1)) * 100}%`;
    }
}
