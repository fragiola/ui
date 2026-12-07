import {
    createFlowModel,
    type FlowEdge,
    type FlowNode,
    type Middleware,
    veto,
    type XY,
} from "@fragiola/flow-angular";
import { connection } from "@fragiola/flow-angular/connection";
import { drag } from "@fragiola/flow-angular/drag";
import { keyboard } from "@fragiola/flow-angular/keyboard";
import { minimap } from "@fragiola/flow-angular/minimap";
import { reconnection } from "@fragiola/flow-angular/reconnection";
import { selection } from "@fragiola/flow-angular/selection";
import {
    COLUMN_GAP,
    conditionHolds,
    ROW_GAP,
    START_WORKFLOW,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";

type Node = FlowNode<WorkflowTypes>;
type Edge = FlowEdge<WorkflowTypes>;

// The workflow's model and what the toolbar reads from it: the steps that
// hang loose, where a test run goes next, and the tidy positions of every
// step. Everything but the model is a pure function of the nodes and edges
// it holds.

// Selection, drag, connecting, moving an edge's end, the keyboard and the
// minimap. Undo is not among them: Flow has no history of its own, and the
// block does not keep one.
export const FEATURES = [
    selection(),
    drag(),
    connection(),
    reconnection(),
    keyboard({ step: 10, fastStep: 50 }),
    minimap(),
] as const;

export type Features = typeof FEATURES;

// What may connect, for a drag, a reconnection and anything else that adds
// an edge: never a step to itself, never twice the same way, never a loop
// (a workflow runs forward).
const rules: Middleware<WorkflowTypes, Features> = (ctx, next) => {
    if (ctx.command !== "edge.add" && ctx.command !== "edge.reconnect")
        return next();
    const { source, target, sourceHandle } = ctx.payload;
    const edges = ctx.state.edges.filter(
        (edge) =>
            ctx.command !== "edge.reconnect" || edge.id !== ctx.payload.edgeId,
    );
    if (source === target) return veto("a step does not lead to itself");
    if (
        edges.some(
            (edge) =>
                edge.source === source &&
                edge.target === target &&
                (edge.sourceHandle ?? null) === (sourceHandle ?? null),
        )
    )
        return veto("those steps are already connected");
    if (closesLoop(edges, source, target))
        return veto("that connection would close a loop");
    return next();
};

/** A new model of the starting workflow, its rules in place. */
export function createWorkflow() {
    const model = createFlowModel<WorkflowTypes, Features>(START_WORKFLOW, {
        features: FEATURES,
        defaultEdgeOptions: { type: "smoothstep" },
    });
    model.use(rules);
    return model;
}

export type WorkflowModel = ReturnType<typeof createWorkflow>;

/**
 * The steps nothing leads to or from: a trigger that starts nothing, and
 * any other step that no edge enters (it would never run).
 */
export function disconnectedSteps(
    nodes: readonly Node[],
    edges: readonly Edge[],
) {
    return nodes
        .filter((node) =>
            node.type === "trigger"
                ? !edges.some((edge) => edge.source === node.id)
                : !edges.some((edge) => edge.target === node.id),
        )
        .map((node) => node.id);
}

/**
 * The next steps after one that ran: every edge out of it, or only the
 * `yes` or the `no` one out of a condition, as it holds for the sample
 * record. The other branch's targets are returned as skipped.
 */
export function nextSteps(node: Node, edges: readonly Edge[]) {
    const out = edges.filter((edge) => edge.source === node.id);
    if (node.type !== "condition") return { next: out, skipped: [] };
    const branch = conditionHolds(node.data) ? "yes" : "no";
    return {
        next: out.filter((edge) => edge.sourceHandle === branch),
        skipped: out.filter((edge) => edge.sourceHandle !== branch),
    };
}

/**
 * Every step in rows by its depth (the longest path from a step no edge
 * enters), each row's steps side by side under the steps before them. A
 * step on a loop (the rules refuse one) is placed once.
 */
export function tidyPositions(nodes: readonly Node[], edges: readonly Edge[]) {
    const depth = new Map<string, number>(nodes.map((node) => [node.id, 0]));
    // Relaxed once per node: a longest path has at most that many edges.
    for (let pass = 0; pass < nodes.length; pass++) {
        let moved = false;
        for (const edge of edges) {
            const next = (depth.get(edge.source) ?? 0) + 1;
            const now = depth.get(edge.target);
            if (now !== undefined && next > now && next < nodes.length) {
                depth.set(edge.target, next);
                moved = true;
            }
        }
        if (!moved) break;
    }
    const rows: Node[][] = [];
    for (const node of nodes) {
        const row = depth.get(node.id) ?? 0;
        rows[row] = [...(rows[row] ?? []), node];
    }
    // Each step under the step before it (a condition's yes half a column
    // to the left, its no half a column to the right), then moved along
    // the row until it clears the step beside it.
    const column = new Map<string, number>();
    const positions = new Map<string, XY>();
    rows.forEach((row = [], y) => {
        const wanted = (node: Node) => {
            const into = edges.find((edge) => edge.target === node.id);
            if (!into) return nodes.indexOf(node);
            const branch =
                into.sourceHandle === "yes"
                    ? -0.5
                    : into.sourceHandle === "no"
                      ? 0.5
                      : 0;
            return (column.get(into.source) ?? 0) + branch;
        };
        const sorted = [...row].sort((a, b) => wanted(a) - wanted(b));
        let last = Number.NEGATIVE_INFINITY;
        for (const node of sorted) {
            const at = Math.max(wanted(node), last + 1);
            last = at;
            column.set(node.id, at);
            positions.set(node.id, { x: at * COLUMN_GAP, y: y * ROW_GAP });
        }
    });
    return positions;
}

/** Whether an edge from `source` to `target` would close a loop. */
export function closesLoop(
    edges: readonly Edge[],
    source: string,
    target: string,
) {
    const seen = new Set<string>();
    const queue = [target];
    while (queue.length > 0) {
        const id = queue.shift() as string;
        if (id === source) return true;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const edge of edges)
            if (edge.source === id) queue.push(edge.target);
    }
    return false;
}
