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
import { keyboard } from "@fragiola/flow-angular/keyboard";
import { selection } from "@fragiola/flow-angular/selection";
import { FLOW } from "#/components/ui/flow";
import { Kbd } from "#/components/ui/kbd";

// The keyboard (`keyboard()`): Tab walks the nodes, their handles and the
// edges, each with the registry's focus ring (an edge draws it as its line
// in `ring`); Enter or Space selects; the arrows move the selection,
// Shift with them by a larger step; Delete removes it; Escape clears it. On
// a focused handle, Enter starts a connection and the arrows pick where it
// ends. Every handle is named, since a screen reader reads a focused one
// by its name.

interface Types extends FlowTypes {
    readonly nodes: { task: { label: string } };
}

const features = [
    selection(),
    drag(),
    connection(),
    keyboard({ step: 10, fastStep: 40 }),
] as const;

const NODES: FlowNodeInput<Types>[] = [
    {
        id: "draft",
        type: "task",
        position: { x: 0, y: 0 },
        data: { label: "Draft" },
    },
    {
        id: "review",
        type: "task",
        position: { x: 220, y: 0 },
        data: { label: "Review" },
    },
    {
        id: "publish",
        type: "task",
        position: { x: 440, y: 0 },
        data: { label: "Publish" },
    },
];

const EDGES: FlowEdgeInput<Types>[] = [
    { id: "draft-review", source: "draft", target: "review" },
];

const KEYS = [
    ["Tab", "next node, handle or edge"],
    ["Enter", "select, or connect from a handle"],
    ["↑ ↓ ← →", "move"],
    ["Delete", "remove"],
    ["Esc", "clear"],
] as const;

@Component({
    selector: "example-flow-keyboard",
    imports: [FLOW, FlowEdgesItemDirective, FlowNodesItemDirective, Kbd],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div fuiFlowRoot [features]="features" [defaultNodes]="nodes" [defaultEdges]="edges"
                [fitView]="{ padding: 0.1, maxZoom: 1 }" aria-label="Publishing workflow" class="h-[260px]">
                <svg fuiFlowBackground></svg>
                <div fuiFlowViewport>
                    <div fuiFlowEdges>
                        <ng-template flowEdgesItem let-edge>
                            <svg:g [fuiFlowEdge]="edge" [attr.aria-label]="edge.source + ' to ' + edge.target"></svg:g>
                        </ng-template>
                    </div>
                    <div fuiFlowNodes>
                        <ng-template flowNodesItem let-node>
                            <div [fuiFlowNode]="node" [attr.aria-label]="node.data.label">
                                {{ node.data.label }}
                                <div fuiFlowHandle type="target" side="left" [attr.aria-label]="node.data.label + ' input'"></div>
                                <div fuiFlowHandle type="source" side="right" [attr.aria-label]="node.data.label + ' output'"></div>
                            </div>
                        </ng-template>
                    </div>
                    <div fuiFlowNodesSelection aria-label="Selected nodes"></div>
                    <svg fuiFlowConnectionLine></svg>
                </div>
            </div>
            <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-palette-accent/85">
                @for (entry of keys; track entry[0]) {
                    <li class="flex items-center gap-1.5">
                        <kbd fuiKbd>{{ entry[0] }}</kbd>
                        {{ entry[1] }}
                    </li>
                }
            </ul>
        </div>
    `,
})
export default class FlowKeyboard {
    protected readonly features = features;
    protected readonly nodes = NODES;
    protected readonly edges = EDGES;
    protected readonly keys = KEYS;
}
