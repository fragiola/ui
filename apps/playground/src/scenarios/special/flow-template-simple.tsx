import type { FlowEdgeInput, FlowNodeInput } from "@fragiola/flow-react";
import { drag } from "@fragiola/flow-react/drag";
import { selection } from "@fragiola/flow-react/selection";
import { Flow } from "#/components/ui/flow";

// Flow.Template.Simple in four shapes: with its defaults (an input, steps
// with an edge label, an output, a group with a child); empty (the canvas,
// the controls and an empty minimap); without the controls and the minimap,
// with node content of the app's own (`renderNode`); and with features of
// the app's own (selection and drag only: no connection line, no anchors,
// no minimap, so `minimap={false}`).

const NODES: FlowNodeInput[] = [
    {
        id: "in",
        type: "input",
        position: { x: 0, y: 0 },
        data: { label: "Upload" },
    },
    {
        id: "scan",
        type: "step",
        position: { x: 0, y: 110 },
        data: { label: "Scan" },
    },
    {
        id: "box",
        type: "group",
        position: { x: 200, y: 60 },
        width: 180,
        height: 120,
        data: { label: "Storage" },
    },
    {
        id: "store",
        type: "step",
        parentId: "box",
        extent: "parent",
        position: { x: 30, y: 45 },
        data: { label: "Store" },
    },
    {
        id: "out",
        type: "output",
        position: { x: 0, y: 220 },
        data: { label: "Done" },
    },
];

const EDGES: FlowEdgeInput[] = [
    { id: "in-scan", source: "in", target: "scan" },
    {
        id: "scan-store",
        source: "scan",
        target: "store",
        data: { label: "clean" },
    },
    { id: "scan-out", source: "scan", target: "out" },
];

const ownFeatures = [selection(), drag()] as const;

export default function FlowTemplateSimple() {
    return (
        <div className="grid w-[64rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            <figure className="flex min-w-0 flex-col gap-2">
                <figcaption className="text-xs text-palette-accent/85">
                    defaults
                </figcaption>
                <Flow.Template.Simple
                    defaultNodes={NODES}
                    defaultEdges={EDGES}
                    aria-label="Defaults"
                />
            </figure>
            <figure className="flex min-w-0 flex-col gap-2">
                <figcaption className="text-xs text-palette-accent/85">
                    empty
                </figcaption>
                <Flow.Template.Simple aria-label="Empty" />
            </figure>
            <figure className="flex min-w-0 flex-col gap-2">
                <figcaption className="text-xs text-palette-accent/85">
                    no controls, no minimap, renderNode
                </figcaption>
                <Flow.Template.Simple
                    defaultNodes={NODES}
                    defaultEdges={EDGES}
                    controls={false}
                    minimap={false}
                    renderNode={(node) => (
                        <span className="font-mono text-xs">{node.id}</span>
                    )}
                    aria-label="Bare"
                />
            </figure>
            <figure className="flex min-w-0 flex-col gap-2">
                <figcaption className="text-xs text-palette-accent/85">
                    features of the app's own
                </figcaption>
                <Flow.Template.Simple
                    features={ownFeatures}
                    defaultNodes={NODES.filter(
                        (node) => node.type !== "group" && !node.parentId,
                    )}
                    defaultEdges={EDGES.filter(
                        (edge) => edge.target !== "store",
                    )}
                    minimap={false}
                    aria-label="Own features"
                />
            </figure>
        </div>
    );
}
