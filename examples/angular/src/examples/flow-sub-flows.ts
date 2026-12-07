import { Component } from "@angular/core";
import {
    type FlowEdgeInput,
    FlowEdgesItemDirective,
    type FlowNodeInput,
    FlowNodesItemDirective,
    type FlowTypes,
} from "@fragiola/flow-angular";
import { connection } from "@fragiola/flow-angular/connection";
import { drag } from "@fragiola/flow-angular/drag";
import { selection } from "@fragiola/flow-angular/selection";
import { subflows } from "@fragiola/flow-angular/subflows";
import { FLOW } from "#/components/ui/flow";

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

@Component({
    selector: "example-flow-sub-flows",
    imports: [FLOW, FlowEdgesItemDirective, FlowNodesItemDirective],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiFlowRoot [features]="features" [defaultNodes]="nodes" [defaultEdges]="edges"
                [fitView]="{ padding: 0.12, maxZoom: 1 }" aria-label="Services" class="h-[380px]">
                <svg fuiFlowBackground></svg>
                <div fuiFlowViewport>
                    <div fuiFlowEdges>
                        <ng-template flowEdgesItem let-edge>
                            <svg:g [fuiFlowEdge]="edge"></svg:g>
                        </ng-template>
                    </div>
                    <div fuiFlowNodes>
                        <ng-template flowNodesItem let-node>
                            @if (node.type === "group") {
                                <div [fuiFlowGroup]="node" [attr.aria-label]="node.data.label">
                                    <span fuiFlowGroupLabel>{{ node.data.label }}</span>
                                </div>
                            } @else {
                                <div [fuiFlowNode]="node" [attr.aria-label]="node.data.label">
                                    {{ node.data.label }}
                                    <div fuiFlowHandle type="target" side="left" aria-label="Input"></div>
                                    <div fuiFlowHandle type="source" side="right" aria-label="Output"></div>
                                </div>
                            }
                        </ng-template>
                    </div>
                    <svg fuiFlowConnectionLine></svg>
                </div>
            </div>
        </div>
    `,
})
export default class FlowSubFlows {
    protected readonly features = features;
    protected readonly nodes = NODES;
    protected readonly edges = EDGES;
}
