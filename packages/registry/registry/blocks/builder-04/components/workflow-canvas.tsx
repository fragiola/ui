"use client";

import {
    type FlowEdge,
    type FlowNode,
    type FlowRef,
    useFlow,
    useNodesData,
} from "@fragiola/flow-react";
import { Trash2Icon } from "lucide-react";
import { createContext, type DragEvent, useCallback, useContext } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { iconOf, StepIcon } from "#/blocks/builder-04/components/step-icon";
import type {
    Features,
    WorkflowModel,
} from "#/blocks/builder-04/components/workflow-model";
import {
    ACTION_APPS,
    CONDITION_FIELDS,
    CONDITION_OPERATORS,
    DELAY_UNITS,
    KINDS,
    TRIGGER_SOURCES,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { Flow } from "#/ui/flow";
import { Spinner } from "#/ui/spinner";

type Node = FlowNode<WorkflowTypes>;
type Edge = FlowEdge<WorkflowTypes>;

/** Where a step is in a test run. */
export type StepStatus = "running" | "done" | "skipped";

/** The drag type a palette step carries: its template's id. */
export const STEP_DRAG_TYPE = "application/x-workflow-step";

// What the nodes show besides the document: the test run's progress and
// the steps the last validation found loose. Read through a context, so the
// node renderer stays one stable function and only the nodes re-render.
const Marks = createContext<{
    statuses: Readonly<Record<string, StepStatus>>;
    loose: ReadonlySet<string>;
}>({ statuses: {}, loose: new Set() });

/** A step's one line under its name: what it does, in words. */
export function summaryOf(node: Node) {
    switch (node.type) {
        case "trigger":
            return `${TRIGGER_SOURCES[node.data.source].title}: ${node.data.detail}`;
        case "action":
            return `${ACTION_APPS[node.data.app].title}: ${node.data.target}`;
        case "condition":
            return `${CONDITION_FIELDS[node.data.field]} ${CONDITION_OPERATORS[node.data.operator]} ${node.data.value}`;
        case "delay":
            return `${node.data.amount} ${DELAY_UNITS[node.data.unit].toLowerCase()}`;
    }
}

function StepStatusBadge({ node }: { node: Node }) {
    const { statuses, loose } = useContext(Marks);
    const status = statuses[node.id];
    if (status === "running")
        return (
            <Badge className="palette-blue gap-1">
                <Spinner aria-hidden className="size-icon-xs" />
                Running
            </Badge>
        );
    if (status === "done") return <Badge className="palette-green">Done</Badge>;
    if (status === "skipped") return <Badge variant="outline">Skipped</Badge>;
    if (loose.has(node.id))
        return <Badge className="palette-danger">Not connected</Badge>;
    if (!node.data.enabled) return <Badge variant="outline">Off</Badge>;
    return <Badge variant="outline">Ready</Badge>;
}

// A condition's two ways on, at its bottom: `yes` to the left, `no` to the
// right, where the tidied branches stand.
const BRANCHES = [
    { id: "yes", title: "yes", at: "30%" },
    { id: "no", title: "no", at: "70%" },
] as const;

// A step as a card: its kind's icon, its name and what it does, its status,
// and its handles. The workflow runs down: every step but a trigger takes
// an edge on its top, and leads on from its bottom (a condition from two
// handles there). The handles stay where they are under RTL: the canvas is
// a coordinate space.
function StepNode({ node }: { node: Node }) {
    const { loose } = useContext(Marks);
    const kind = KINDS[node.type];
    return (
        <Flow.Node<WorkflowTypes>
            node={node}
            aria-label={`${node.data.label}, ${kind.title.toLowerCase()}`}
            aria-invalid={loose.has(node.id) || undefined}
            className="flex w-60 flex-col gap-2"
        >
            <span className="flex items-start gap-2.5">
                <StepIcon
                    kind={node.type}
                    icon={iconOf(node)}
                    danger={loose.has(node.id)}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                        {node.data.label}
                    </span>
                    <span className="truncate text-xs text-palette-accent/85">
                        {summaryOf(node)}
                    </span>
                </span>
            </span>
            <span className="flex items-center justify-between gap-2">
                <span className="text-xs text-palette-accent/85">
                    {kind.title}
                </span>
                <StepStatusBadge node={node} />
            </span>
            {node.type !== "trigger" && (
                <Flow.Handle
                    type="target"
                    side="top"
                    aria-label={`${node.data.label} input`}
                />
            )}
            {node.type === "condition" ? (
                BRANCHES.map(({ id, title, at }) => (
                    <Flow.Handle
                        key={id}
                        type="source"
                        side="bottom"
                        handleId={id}
                        aria-label={`${node.data.label}, ${title}`}
                        style={{ left: at }}
                    />
                ))
            ) : (
                <Flow.Handle
                    type="source"
                    side="bottom"
                    aria-label={`${node.data.label} output`}
                />
            )}
        </Flow.Node>
    );
}

// An edge: its hit area, its line, `Yes` or `No` out of a condition, the
// anchors that move its ends to another step, and a toolbar to delete it
// while it is selected (Delete does it from the keyboard).
function Connection({ edge }: { edge: Edge }) {
    const { model } = useFlow<WorkflowTypes, Features>();
    const [from, to] = useNodesData<WorkflowTypes>([edge.source, edge.target]);
    const name = `${from?.data.label ?? edge.source} to ${to?.data.label ?? edge.target}`;
    const branch =
        edge.sourceHandle === "yes"
            ? "Yes"
            : edge.sourceHandle === "no"
              ? "No"
              : undefined;
    return (
        <Flow.Edge<WorkflowTypes> edge={edge} aria-label={name}>
            <Flow.EdgeHit />
            <Flow.EdgePath />
            {branch && <Flow.EdgeLabel>{branch}</Flow.EdgeLabel>}
            <Flow.ReconnectAnchor end="source" />
            <Flow.ReconnectAnchor end="target" />
            <Flow.EdgeToolbar aria-label={`Connection ${name}`}>
                <Clickable.Button
                    variant="ghost"
                    size="sm"
                    className="palette-danger"
                    onClick={() =>
                        model.run("edge.remove", { edgeId: edge.id })
                    }
                >
                    <Trash2Icon aria-hidden="true" />
                    Delete connection
                </Clickable.Button>
            </Flow.EdgeToolbar>
        </Flow.Edge>
    );
}

const renderNode = (node: Node) => <StepNode node={node} />;
const renderEdge = (edge: Edge) => <Connection edge={edge} />;

// The canvas: the dots, the connections, the steps, the line of a
// connection being drawn, the box selection (Shift and drag), the zoom
// controls and the minimap. A palette step dropped on it is added where it
// fell (`onDropStep`, with the drop's flow point).
export function WorkflowCanvas({
    model,
    flowRef,
    statuses,
    loose,
    compact,
    onDropStep,
}: {
    model: WorkflowModel;
    flowRef: FlowRef<WorkflowTypes, Features>;
    statuses: Readonly<Record<string, StepStatus>>;
    loose: ReadonlySet<string>;
    /** a narrow canvas: a smaller minimap */
    compact: boolean;
    onDropStep: (templateId: string, at: { x: number; y: number }) => void;
}) {
    const over = useCallback((event: DragEvent) => {
        if (!event.dataTransfer.types.includes(STEP_DRAG_TYPE)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    }, []);
    const drop = (event: DragEvent) => {
        const id = event.dataTransfer.getData(STEP_DRAG_TYPE);
        const engine = flowRef.current?.engine;
        if (!id || !engine) return;
        event.preventDefault();
        onDropStep(
            id,
            engine.get("screen-to-flow", {
                x: event.clientX,
                y: event.clientY,
            }),
        );
    };
    return (
        <Marks.Provider value={{ statuses, loose }}>
            {/* The drop target of the palette's drag: a native drag and drop,
                which the canvas's own pointer gestures leave alone. */}
            {/* biome-ignore lint/a11y/noStaticElementInteractions: the keyboard adds a step from the palette's buttons */}
            <div className="h-full" onDragOver={over} onDrop={drop}>
                <Flow.Root<WorkflowTypes, Features>
                    model={model}
                    flowRef={flowRef}
                    fitView={{ padding: 0.12, maxZoom: 1 }}
                    aria-label="Workflow canvas"
                    className="h-full rounded-none border-0"
                >
                    <Flow.Background />
                    <Flow.Viewport>
                        <Flow.Edges<WorkflowTypes>>{renderEdge}</Flow.Edges>
                        <Flow.Nodes<WorkflowTypes>>{renderNode}</Flow.Nodes>
                        <Flow.NodesSelection aria-label="Selected steps" />
                        <Flow.ConnectionLine />
                    </Flow.Viewport>
                    <Flow.SelectionBox />
                    <Flow.Controls>
                        <Flow.ZoomIn />
                        <Flow.ZoomOut />
                        <Flow.FitView />
                        <Flow.ToggleInteractive />
                    </Flow.Controls>
                    <Flow.MiniMap
                        width={compact ? 120 : 180}
                        height={compact ? 80 : 120}
                    />
                </Flow.Root>
            </div>
        </Marks.Provider>
    );
}
