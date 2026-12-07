import { Component } from "@angular/core";
import {
    type FlowEdgeInput,
    FlowEdgesItemDirective,
    type FlowNodeInput,
    FlowNodesItemDirective,
    type FlowTypes,
} from "@fragiola/flow-angular";
import { drag } from "@fragiola/flow-angular/drag";
import { minimap } from "@fragiola/flow-angular/minimap";
import { selection } from "@fragiola/flow-angular/selection";
import { FLOW } from "#/components/ui/flow";

// A larger map with the minimap and the controls: forty steps in a grid,
// more than the canvas shows. The minimap (`minimap()`) draws every node
// small and veils what the canvas does not show; drag on it or scroll it
// to move the view. The controls zoom in and out around the centre, fit
// every node, and lock the flow — no dragging or selecting, pan and zoom
// still on — each button disabled while its action cannot run.

interface Types extends FlowTypes {
    readonly nodes: { step: { label: string } };
}

const features = [selection(), drag(), minimap()] as const;

const COLUMNS = 8;

const NODES: FlowNodeInput<Types>[] = Array.from({ length: 40 }, (_, i) => ({
    id: `s${i}`,
    type: "step",
    position: { x: (i % COLUMNS) * 190, y: Math.floor(i / COLUMNS) * 120 },
    data: { label: `Step ${i + 1}` },
    selected: i === 9,
}));

const EDGES: FlowEdgeInput<Types>[] = NODES.slice(1).map((node, i) => ({
    id: `e${i}`,
    source: `s${i}`,
    target: node.id as string,
}));

@Component({
    selector: "example-flow-minimap",
    imports: [FLOW, FlowEdgesItemDirective, FlowNodesItemDirective],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiFlowRoot [features]="features" [defaultNodes]="nodes" [defaultEdges]="edges"
                [defaultViewport]="{ x: 24, y: 24, zoom: 0.9 }" aria-label="Onboarding steps" class="h-[420px]">
                <svg fuiFlowBackground></svg>
                <div fuiFlowViewport>
                    <div fuiFlowEdges>
                        <ng-template flowEdgesItem let-edge>
                            <svg:g [fuiFlowEdge]="edge"></svg:g>
                        </ng-template>
                    </div>
                    <div fuiFlowNodes>
                        <ng-template flowNodesItem let-node>
                            <div [fuiFlowNode]="node" [attr.aria-label]="node.data.label">
                                {{ node.data.label }}
                                <div fuiFlowHandle type="target" side="left"></div>
                                <div fuiFlowHandle type="source" side="right"></div>
                            </div>
                        </ng-template>
                    </div>
                </div>
                <div fuiFlowSelectionBox></div>
                <div fuiFlowControls>
                    <button fuiFlowZoomIn></button>
                    <button fuiFlowZoomOut></button>
                    <button fuiFlowFitView></button>
                    <button fuiFlowToggleInteractive></button>
                </div>
                <svg fuiFlowMiniMap [width]="180" [height]="120"></svg>
            </div>
        </div>
    `,
})
export default class FlowMinimap {
    protected readonly features = features;
    protected readonly nodes = NODES;
    protected readonly edges = EDGES;
}
