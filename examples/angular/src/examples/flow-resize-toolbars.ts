import { Component } from "@angular/core";
import {
    type FlowEdgeInput,
    FlowEdgesItemDirective,
    type FlowNode,
    type FlowNodeInput,
    FlowNodesItemDirective,
    type FlowTypes,
    injectFlowRef,
} from "@fragiola/flow-angular";
import { connection } from "@fragiola/flow-angular/connection";
import { drag } from "@fragiola/flow-angular/drag";
import { resize } from "@fragiola/flow-angular/resize";
import { selection } from "@fragiola/flow-angular/selection";
import { LucideCopy, LucideTrash2 } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { FLOW } from "#/components/ui/flow";

// Resizing and toolbars: select a note and its resizer appears — a mark
// on each corner, a line along each side — and its toolbar above it, with
// a Duplicate and a Delete button. Select an edge and its toolbar stands at
// its middle. The notes' size is the document's (`width`, `height`), and a
// resize runs `node.resize`; the toolbars' buttons run the model's
// commands through the root's `flowRef`.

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

@Component({
    selector: "example-flow-resize-toolbars",
    imports: [
        FLOW,
        FlowEdgesItemDirective,
        FlowNodesItemDirective,
        CLICKABLE,
        LucideCopy,
        LucideTrash2,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiFlowRoot [features]="features" [defaultNodes]="nodes" [defaultEdges]="edges" [flowRef]="flow"
                [fitView]="{ padding: 0.3, maxZoom: 1 }" aria-label="Planning notes" class="h-[400px]">
                <svg fuiFlowBackground></svg>
                <div fuiFlowViewport>
                    <div fuiFlowEdges>
                        <ng-template flowEdgesItem let-edge>
                            <svg:g [fuiFlowEdge]="edge">
                                <svg:path fuiFlowEdgeHit />
                                <svg:path fuiFlowEdgePath />
                                <xhtml:div fuiFlowEdgeToolbar aria-label="Edge actions">
                                    <button fuiClickableButton variant="ghost" size="sm" class="palette-danger"
                                        (click)="removeEdge(edge.id)">
                                        <svg lucideTrash2 aria-hidden="true"></svg>
                                        Remove
                                    </button>
                                </xhtml:div>
                            </svg:g>
                        </ng-template>
                    </div>
                    <div fuiFlowNodes>
                        <ng-template flowNodesItem let-node>
                            <div [fuiFlowNode]="node" [attr.aria-label]="node.data.text">
                                @if (node.selected) {
                                    <div fuiFlowNodeResizer [minWidth]="140" [minHeight]="64"></div>
                                }
                                <div fuiFlowNodeToolbar aria-label="Note actions">
                                    <button fuiClickableButton variant="ghost" size="sm" (click)="duplicate(node)">
                                        <svg lucideCopy aria-hidden="true"></svg>
                                        Duplicate
                                    </button>
                                    <button fuiClickableButton variant="ghost" size="sm" class="palette-danger"
                                        (click)="removeNode(node.id)">
                                        <svg lucideTrash2 aria-hidden="true"></svg>
                                        Delete
                                    </button>
                                </div>
                                {{ node.data.text }}
                                <div fuiFlowHandle type="target" side="left"></div>
                                <div fuiFlowHandle type="source" side="right"></div>
                            </div>
                        </ng-template>
                    </div>
                    <svg fuiFlowConnectionLine></svg>
                </div>
            </div>
        </div>
    `,
})
export default class FlowResizeToolbars {
    protected readonly features = features;
    protected readonly nodes = NODES;
    protected readonly edges = EDGES;
    protected readonly flow = injectFlowRef<Types, typeof features>();

    protected duplicate(node: FlowNode) {
        this.flow.current?.model.run("node.add", {
            type: "note",
            position: { x: node.position.x + 40, y: node.position.y + 140 },
            width: node.width,
            height: node.height,
            data: { text: String(node.data.text) },
        });
    }

    protected removeNode(nodeId: string) {
        this.flow.current?.model.run("node.remove", { nodeId });
    }

    protected removeEdge(edgeId: string) {
        this.flow.current?.model.run("edge.remove", { edgeId });
    }
}
