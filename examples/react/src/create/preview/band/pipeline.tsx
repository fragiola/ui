import type { FlowEdgeInput, FlowNodeInput } from "@fragiola/flow-react";
import { Flow } from "#/components/ui/flow";

// Flow's panel: a release pipeline, with the controls and the minimap. The
// canvas is the panel edge to edge: it gives up its own frame.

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
        position: { x: -170, y: 120 },
        data: { label: "Run tests" },
    },
    {
        id: "lint",
        type: "step",
        position: { x: 170, y: 120 },
        data: { label: "Lint" },
    },
    {
        id: "build",
        type: "step",
        position: { x: 0, y: 240 },
        data: { label: "Build" },
    },
    {
        id: "release",
        type: "output",
        position: { x: 0, y: 360 },
        data: { label: "Release" },
    },
];

const EDGES: FlowEdgeInput[] = [
    { id: "commit-test", source: "commit", target: "test" },
    { id: "commit-lint", source: "commit", target: "lint" },
    { id: "test-build", source: "test", target: "build" },
    { id: "lint-build", source: "lint", target: "build" },
    {
        id: "build-release",
        source: "build",
        target: "release",
        animated: true,
        data: { label: "on approval" },
    },
];

export function Pipeline() {
    return (
        <Flow.Template.Simple
            defaultNodes={NODES}
            defaultEdges={EDGES}
            aria-label="Release pipeline"
            className="h-full rounded-none border-0"
        />
    );
}
