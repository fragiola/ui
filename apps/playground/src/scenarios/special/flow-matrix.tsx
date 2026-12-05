import type { FlowEdgeInput, FlowNodeInput } from "@fragiola/flow-react";
import { Flow } from "#/components/ui/flow";

// The same flow under each condition, beside the default: two palette
// swaps on the root (the template's className: the dots, the edges, the
// handles, the selection and the controls take it), each density (the
// cards' padding, the handles and the controls follow the spacing scale),
// right-to-left (the canvas stays put — it is a coordinate space — while
// the controls and the minimap swap corners and the text mirrors), and the
// other design axes on a frame. In every frame a node and an edge are
// selected, an edge is animated and one has a label; a group holds a
// child. Dark comes from the toolbar.

const NODES: FlowNodeInput[] = [
    {
        id: "in",
        type: "input",
        position: { x: 0, y: 0 },
        data: { label: "Request" },
    },
    {
        id: "auth",
        type: "step",
        position: { x: 0, y: 110 },
        selected: true,
        data: { label: "Authenticate" },
    },
    {
        id: "team",
        type: "group",
        position: { x: 190, y: 70 },
        width: 190,
        height: 130,
        data: { label: "Workers" },
    },
    {
        id: "job",
        type: "step",
        parentId: "team",
        extent: "parent",
        position: { x: 30, y: 50 },
        data: { label: "Queue job" },
    },
    {
        id: "out",
        type: "output",
        position: { x: 0, y: 240 },
        data: { label: "Response" },
    },
];

const EDGES: FlowEdgeInput[] = [
    { id: "in-auth", source: "in", target: "auth", selected: true },
    { id: "auth-job", source: "auth", target: "job", animated: true },
    { id: "auth-out", source: "auth", target: "out", data: { label: "200" } },
];

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-raised", className: "palette-raised" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "elevation raised", attrs: { "data-elevation": "raised" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
    { label: "handle dots", attrs: { "data-handle": "dots" } },
];

export default function FlowMatrix() {
    return (
        <div className="grid w-[80rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <Flow.Template.Simple
                        defaultNodes={NODES}
                        defaultEdges={EDGES}
                        aria-label={label}
                        className={className}
                    />
                </figure>
            ))}
        </div>
    );
}
