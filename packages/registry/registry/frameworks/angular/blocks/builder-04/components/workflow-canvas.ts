import { Component, effect, input, output, signal } from "@angular/core";
import {
    type FlowEdge,
    FlowEdgesItemDirective,
    type FlowNode,
    FlowNodesItemDirective,
    type FlowRef,
} from "@fragiola/flow-angular";
import { LucideTrash2 } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import {
    iconOf,
    STEP_DRAG_TYPE,
    type StepStatus,
    summaryOf,
} from "#/blocks/builder-04/components/step-format";
import { StepIcon } from "#/blocks/builder-04/components/step-icon";
import type {
    Features,
    WorkflowModel,
} from "#/blocks/builder-04/components/workflow-model";
import { KINDS, type WorkflowTypes } from "#/blocks/builder-04/data";
import { FLOW } from "#/ui/flow";
import { Spinner } from "#/ui/spinner";

type Node = FlowNode<WorkflowTypes>;
type Edge = FlowEdge<WorkflowTypes>;

// A condition's two ways on, at its bottom: `yes` to the left, `no` to the
// right, where the tidied branches stand.
const BRANCHES = [
    { id: "yes", title: "yes", at: "30%" },
    { id: "no", title: "no", at: "70%" },
] as const;

// The canvas: the dots, the connections, the steps, the line of a
// connection being drawn, the box selection (Shift and drag), the zoom
// controls and the minimap. A palette step dropped on it is added where it
// fell (the `(dropStep)` output, with the drop's flow point: React's
// `onDropStep`).
//
// A step is a card: its kind's icon, its name and what it does, its status
// (the test run's progress, or the mark the last validation left on a loose
// step), and its handles. The workflow runs down: every step but a trigger
// takes an edge on its top, and leads on from its bottom (a condition from
// two handles there). The handles stay where they are under RTL: the canvas
// is a coordinate space.
//
// A connection: its hit area, its line, `Yes` or `No` out of a condition,
// the anchors that move its ends to another step, and a toolbar to delete
// it while it is selected (Delete does it from the keyboard).
//
// The drop target of the palette's drag is the host: a native drag and
// drop, which the canvas's own pointer gestures leave alone.
@Component({
    selector: "[fuiWorkflowCanvas]",
    imports: [
        Badge,
        CLICKABLE,
        FLOW,
        FlowEdgesItemDirective,
        FlowNodesItemDirective,
        LucideTrash2,
        Spinner,
        StepIcon,
    ],
    host: {
        class: "h-full",
        "(dragover)": "over($event)",
        "(drop)": "drop($event)",
    },
    template: `
        <div
            fuiFlowRoot
            [model]="model()"
            [flowRef]="flowRef()"
            [fitView]="fit"
            aria-label="Workflow canvas"
            [class]="root"
        >
            <svg fuiFlowBackground></svg>
            <div fuiFlowViewport>
                <div fuiFlowEdges>
                    <ng-template [flowEdgesItem]="model()" let-edge>
                        <svg:g [fuiFlowEdge]="edge" [attr.aria-label]="nameOf(edge)">
                            <svg:path fuiFlowEdgeHit />
                            <svg:path fuiFlowEdgePath />
                            @if (branchOf(edge); as branch) {
                                <xhtml:div fuiFlowEdgeLabel>{{ branch }}</xhtml:div>
                            }
                            <svg:circle fuiFlowReconnectAnchor end="source" />
                            <svg:circle fuiFlowReconnectAnchor end="target" />
                            <xhtml:div fuiFlowEdgeToolbar [attr.aria-label]="'Connection ' + nameOf(edge)">
                                <button fuiClickableButton variant="ghost" size="sm" [class]="danger" (click)="removeEdge(edge.id)">
                                    <svg lucideTrash2 aria-hidden="true"></svg>
                                    Delete connection
                                </button>
                            </xhtml:div>
                        </svg:g>
                    </ng-template>
                </div>
                <div fuiFlowNodes>
                    <ng-template [flowNodesItem]="model()" let-node>
                        <div
                            [fuiFlowNode]="node"
                            [attr.aria-label]="stepName(node)"
                            [attr.aria-invalid]="loose().has(node.id) || null"
                            [class]="card"
                        >
                            <span [class]="head">
                                <span fuiStepIcon [kind]="node.type" [icon]="iconOf(node)" [danger]="loose().has(node.id)"></span>
                                <span [class]="words">
                                    <span [class]="name">{{ node.data.label }}</span>
                                    <span [class]="summary">{{ summaryOf(node) }}</span>
                                </span>
                            </span>
                            <span [class]="foot">
                                <span [class]="kindText">{{ kindOf(node).title }}</span>
                                @switch (badgeOf(node)) {
                                    @case ("running") {
                                        <span fuiBadge [class]="running"><svg fuiSpinner aria-hidden="true" [class]="spinner"></svg>Running</span>
                                    }
                                    @case ("done") {
                                        <span fuiBadge [class]="done">Done</span>
                                    }
                                    @case ("skipped") {
                                        <span fuiBadge variant="outline">Skipped</span>
                                    }
                                    @case ("loose") {
                                        <span fuiBadge [class]="danger">Not connected</span>
                                    }
                                    @case ("off") {
                                        <span fuiBadge variant="outline">Off</span>
                                    }
                                    @default {
                                        <span fuiBadge variant="outline">Ready</span>
                                    }
                                }
                            </span>
                            @if (node.type !== "trigger") {
                                <div fuiFlowHandle type="target" side="top" [attr.aria-label]="node.data.label + ' input'"></div>
                            }
                            @if (node.type === "condition") {
                                @for (branch of branches; track branch.id) {
                                    <div
                                        fuiFlowHandle
                                        type="source"
                                        side="bottom"
                                        [handleId]="branch.id"
                                        [attr.aria-label]="node.data.label + ', ' + branch.title"
                                        [style.left]="branch.at"
                                    ></div>
                                }
                            } @else {
                                <div fuiFlowHandle type="source" side="bottom" [attr.aria-label]="node.data.label + ' output'"></div>
                            }
                        </div>
                    </ng-template>
                </div>
                <div fuiFlowNodesSelection aria-label="Selected steps"></div>
                <svg fuiFlowConnectionLine></svg>
            </div>
            <div fuiFlowSelectionBox></div>
            <div fuiFlowControls>
                <button fuiFlowZoomIn></button>
                <button fuiFlowZoomOut></button>
                <button fuiFlowFitView></button>
                <button fuiFlowToggleInteractive></button>
            </div>
            <svg fuiFlowMiniMap [width]="compact() ? 120 : 180" [height]="compact() ? 80 : 120"></svg>
        </div>
    `,
})
export class WorkflowCanvas {
    readonly model = input.required<WorkflowModel>();
    readonly flowRef = input.required<FlowRef<WorkflowTypes, Features>>();
    readonly statuses = input.required<Readonly<Record<string, StepStatus>>>();
    readonly loose = input.required<ReadonlySet<string>>();
    /** a narrow canvas: a smaller minimap */
    readonly compact = input.required<boolean>();
    readonly dropStep = output<{
        templateId: string;
        at: { x: number; y: number };
    }>();
    // The steps' names, for a connection's: read from the model as it changes.
    readonly #nodes = signal<readonly Node[]>([]);
    protected readonly branches = BRANCHES;
    protected readonly fit = { padding: 0.12, maxZoom: 1 };
    protected readonly iconOf = iconOf;
    protected readonly summaryOf = summaryOf;
    protected readonly root = "h-full rounded-none border-0";
    protected readonly card = "flex w-60 flex-col gap-2";
    protected readonly head = "flex items-start gap-2.5";
    protected readonly words = "flex min-w-0 flex-1 flex-col";
    protected readonly name = "truncate font-medium";
    protected readonly summary = "truncate text-xs text-palette-accent/85";
    protected readonly foot = "flex items-center justify-between gap-2";
    protected readonly kindText = "text-xs text-palette-accent/85";
    protected readonly running = "palette-blue gap-1";
    protected readonly spinner = "size-icon-xs";
    protected readonly done = "palette-green";
    protected readonly danger = "palette-danger";

    constructor() {
        effect((onCleanup) => {
            const model = this.model();
            this.#nodes.set(model.get("all-nodes"));
            onCleanup(
                model.subscribe(() => this.#nodes.set(model.get("all-nodes"))),
            );
        });
    }

    protected kindOf(node: Node) {
        return KINDS[node.type];
    }

    protected stepName(node: Node): string {
        return `${node.data.label}, ${KINDS[node.type].title.toLowerCase()}`;
    }

    /** What the step's badge says: the run's status, else the validation's mark, else whether it is on. */
    protected badgeOf(node: Node): string {
        const status = this.statuses()[node.id];
        if (status) return status;
        if (this.loose().has(node.id)) return "loose";
        return node.data.enabled ? "ready" : "off";
    }

    protected nameOf(edge: Edge): string {
        return `${this.#labelOf(edge.source)} to ${this.#labelOf(edge.target)}`;
    }

    protected branchOf(edge: Edge): string | undefined {
        return edge.sourceHandle === "yes"
            ? "Yes"
            : edge.sourceHandle === "no"
              ? "No"
              : undefined;
    }

    protected removeEdge(edgeId: string): void {
        this.model().run("edge.remove", { edgeId });
    }

    protected over(event: DragEvent): void {
        if (!event.dataTransfer?.types.includes(STEP_DRAG_TYPE)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    }

    protected drop(event: DragEvent): void {
        const id = event.dataTransfer?.getData(STEP_DRAG_TYPE);
        const engine = this.flowRef().current?.engine;
        if (!id || !engine) return;
        event.preventDefault();
        this.dropStep.emit({
            templateId: id,
            at: engine.get("screen-to-flow", {
                x: event.clientX,
                y: event.clientY,
            }),
        });
    }

    #labelOf(id: string): string {
        return this.#nodes().find((node) => node.id === id)?.data.label ?? id;
    }
}
