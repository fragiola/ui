import { Component } from "@angular/core";
import type { FlowEdgeInput, FlowNodeInput } from "@fragiola/flow-angular";
import { FLOW } from "#/components/ui/flow";

// A node editor in one line: Flow.Template.Simple draws the canvas — the
// dots, the nodes as cards with a handle above and below (an `input` node
// with its output only, an `output` node with its input only), the edges
// with their labels — with the controls and the minimap. Drag a node,
// draw a box with Shift, connect a bottom handle to a top one, drag an
// edge's end to another node; Tab walks the nodes and edges, the arrows
// move the focused one. A node's and an edge's `data.label` is the text
// it shows: the package writes none.

const NODES: FlowNodeInput[] = [
    {
        id: "commit",
        type: "input",
        position: { x: 0, y: 0 },
        data: { label: "Commit" },
    },
    {
        id: "test",
        type: "step",
        position: { x: -150, y: 130 },
        data: { label: "Run tests" },
    },
    {
        id: "lint",
        type: "step",
        position: { x: 150, y: 130 },
        data: { label: "Lint" },
    },
    {
        id: "build",
        type: "step",
        position: { x: 0, y: 260 },
        data: { label: "Build" },
    },
    {
        id: "staging",
        type: "step",
        position: { x: 0, y: 390 },
        data: { label: "Deploy to staging" },
    },
    {
        id: "release",
        type: "output",
        position: { x: 0, y: 520 },
        data: { label: "Release" },
    },
];

const EDGES: FlowEdgeInput[] = [
    { id: "commit-test", source: "commit", target: "test" },
    { id: "commit-lint", source: "commit", target: "lint" },
    { id: "test-build", source: "test", target: "build" },
    { id: "lint-build", source: "lint", target: "build" },
    { id: "build-staging", source: "build", target: "staging", animated: true },
    {
        id: "staging-release",
        source: "staging",
        target: "release",
        data: { label: "on approval" },
    },
];

@Component({
    selector: "example-flow",
    imports: [FLOW],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiFlowTemplateSimple [defaultNodes]="nodes" [defaultEdges]="edges" aria-label="Release pipeline"
                class="h-[460px]"></div>
        </div>
    `,
})
export default class FlowExample {
    protected readonly nodes = NODES;
    protected readonly edges = EDGES;
}
