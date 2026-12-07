import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    Component,
    computed,
    DestroyRef,
    type ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    type FlowNodeInput,
    injectFlowRef,
    type NodeDataPatchOf,
} from "@fragiola/flow-angular";
import {
    LucideArrowLeft,
    LucideCircleAlert,
    LucideCircleCheck,
    LucidePencil,
    LucidePlus,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import type { StepStatus } from "#/blocks/builder-04/components/step-format";
import { StepPalette } from "#/blocks/builder-04/components/step-palette";
import { StepProperties } from "#/blocks/builder-04/components/step-properties";
import { injectNarrow } from "#/blocks/builder-04/components/use-narrow";
import { WorkflowCanvas } from "#/blocks/builder-04/components/workflow-canvas";
import {
    createWorkflow,
    disconnectedSteps,
    type Features,
    nextSteps,
    tidyPositions,
} from "#/blocks/builder-04/components/workflow-model";
import { WorkflowToolbar } from "#/blocks/builder-04/components/workflow-toolbar";
import {
    runStep,
    SAMPLE_LEAD,
    STEP_TEMPLATES,
    type StepTemplate,
    WORKFLOW_TITLE,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { cn } from "#/lib/cn";
import { SPLITTER } from "#/ui/splitter";
import { createToastManager, TOAST, type ToastData } from "#/ui/toast";

// Builder 04 — a workflow automation editor on Flow: a palette of steps
// (triggers, actions, conditions, delays) to search and to drag onto the
// canvas or add from the keyboard; the canvas with the steps as cards (an
// icon, a name, a status badge and handles), connections to draw, move and
// delete, selection, pan, zoom, the controls and the minimap; the selected
// step's properties, which depend on its kind; and a toolbar that tidies
// the steps, validates the workflow, runs it step by step on a sample
// record and exports it as JSON. Three Splitter panes when wide; below
// 960px of its own width, one view at a time (the canvas, the steps, the
// properties) with a way back.
//
//   <div fuiBuilder04></div>
//
// The block owns the workflow: a Flow model made once, read through its
// subscription into signals. The package keeps no history, so there is no
// undo. Saving the workflow is the app's: "Export JSON" shows the document
// to store. The toasts' queue is the block's own (createToastManager),
// given to its Provider; each toast's `data` is a ToastData.
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type View = "canvas" | "steps" | "properties";

// A new step's size before it is measured, to centre it where it lands.
const STEP_SIZE = { width: 240, height: 92 };

@Component({
    selector: "[fuiBuilder04]",
    imports: [
        CLICKABLE,
        LucideArrowLeft,
        LucidePencil,
        LucidePlus,
        NgTemplateOutlet,
        SPLITTER,
        StepPalette,
        StepProperties,
        TEXT,
        TOAST,
        WorkflowCanvas,
        WorkflowToolbar,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <header [class]="header">
                <div [class]="heading">
                    <h1 fuiTextHeading [class]="title">{{ workflowTitle }}</h1>
                    <p role="status" [class]="status">{{ message() }}</p>
                </div>
                <div
                    fuiWorkflowToolbar
                    [running]="running()"
                    [json]="json()"
                    (tidy)="tidy()"
                    (validate)="validate()"
                    (run)="run()"
                ></div>
            </header>
            <ng-template #canvas>
                <div
                    fuiWorkflowCanvas
                    [model]="model"
                    [flowRef]="flowRef"
                    [statuses]="statuses()"
                    [loose]="loose()"
                    [compact]="narrow()"
                    (dropStep)="dropped($event.templateId, $event.at)"
                ></div>
            </ng-template>
            @if (narrow()) {
                <div [class]="column">
                    @if (view() !== "canvas") {
                        <div [class]="pane">
                            <div [class]="backRow">
                                <button fuiClickableButton variant="ghost" size="sm" (click)="back()">
                                    <svg lucideArrowLeft [class]="backIcon"></svg>
                                    Back to the canvas
                                </button>
                            </div>
                            @if (view() === "steps") {
                                <div fuiStepPalette (add)="add($event)"></div>
                            } @else {
                                <div
                                    fuiStepProperties
                                    [selected]="selected()"
                                    (change)="change($event.nodeId, $event.patch)"
                                    (remove)="remove($event)"
                                ></div>
                            }
                        </div>
                    }
                    <div [class]="canvasView()">
                        <div [class]="actions">
                            <button #addButton fuiClickableButton variant="outline" size="sm" (click)="open('steps')">
                                <svg lucidePlus aria-hidden="true"></svg>
                                Add step
                            </button>
                            <button
                                fuiClickableButton
                                variant="outline"
                                size="sm"
                                [disabled]="selected().length !== 1"
                                (click)="open('properties')"
                            >
                                <svg lucidePencil aria-hidden="true"></svg>
                                Edit step
                            </button>
                        </div>
                        <div [class]="canvasBox">
                            <ng-container [ngTemplateOutlet]="canvas" />
                        </div>
                    </div>
                </div>
            } @else {
                <div fuiSplitterGroup [class]="group">
                    <div fuiSplitterPanel defaultSize="17rem" minSize="14rem">
                        <div [class]="scroll">
                            <div fuiStepPalette (add)="add($event)"></div>
                        </div>
                    </div>
                    <div fuiSplitterSeparator aria-label="Resize the steps">
                        <span fuiSplitterGrip></span>
                    </div>
                    <div fuiSplitterPanel minSize="20rem">
                        <ng-container [ngTemplateOutlet]="canvas" />
                    </div>
                    <div fuiSplitterSeparator aria-label="Resize the properties">
                        <span fuiSplitterGrip></span>
                    </div>
                    <div fuiSplitterPanel defaultSize="19rem" minSize="15rem">
                        <div [class]="scroll">
                            <div
                                fuiStepProperties
                                [selected]="selected()"
                                (change)="change($event.nodeId, $event.patch)"
                                (remove)="remove($event)"
                            ></div>
                        </div>
                    </div>
                </div>
            }
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Builder04 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly toasts = createToastManager();
    protected readonly narrow = injectNarrow(960);
    protected readonly model = createWorkflow();
    protected readonly flowRef = injectFlowRef<WorkflowTypes, Features>();
    protected readonly nodes = signal(this.model.get("all-nodes"));
    protected readonly edges = signal(this.model.get("all-edges"));
    protected readonly selected = computed(() =>
        this.nodes().filter((node) => node.selected),
    );
    protected readonly statuses = signal<Record<string, StepStatus>>({});
    // Once validated, the loose steps stay marked until they are connected.
    protected readonly validated = signal(false);
    protected readonly loose = computed(
        () =>
            new Set(
                this.validated()
                    ? disconnectedSteps(this.nodes(), this.edges())
                    : [],
            ),
    );
    protected readonly running = signal(false);
    protected readonly message = signal("");
    // Narrow, the one view shown, and what takes the focus when it opens.
    protected readonly view = signal<View>("canvas");
    protected readonly json = computed(() =>
        JSON.stringify(
            {
                ...this.model.get("flow-json"),
                nodes: this.nodes().map(
                    ({ selected: _selected, ...node }) => node,
                ),
                edges: this.edges().map(
                    ({ selected: _selected, ...edge }) => edge,
                ),
            },
            null,
            2,
        ),
    );
    protected readonly workflowTitle = WORKFLOW_TITLE;
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly canvasView = computed(() =>
        cn(
            "min-h-0 flex-1 flex-col",
            this.view() === "canvas" ? "flex" : "hidden",
        ),
    );
    protected readonly header =
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3";
    protected readonly heading = "flex min-w-0 flex-1 basis-48 flex-col";
    protected readonly title = "text-lg";
    protected readonly status = "min-h-5 text-sm text-palette-accent/85";
    protected readonly column = "flex min-h-0 flex-1 flex-col";
    protected readonly pane = "min-h-0 flex-1 overflow-y-auto";
    protected readonly backRow = "px-4 pt-3";
    protected readonly backIcon = "rtl:-scale-x-100";
    protected readonly actions =
        "flex flex-wrap gap-2 border-b border-palette-line px-4 py-2";
    protected readonly canvasBox = "min-h-0 flex-1";
    protected readonly group = "min-h-0 w-full flex-1";
    protected readonly scroll = "h-full overflow-y-auto";
    private readonly palette = viewChild(StepPalette);
    private readonly properties = viewChild(StepProperties);
    private readonly addButton =
        viewChild<ElementRef<HTMLButtonElement>>("addButton");
    readonly #injector = inject(Injector);

    constructor() {
        inject(DestroyRef).onDestroy(
            this.model.subscribe(() => {
                this.nodes.set(this.model.get("all-nodes"));
                this.edges.set(this.model.get("all-edges"));
            }),
        );
    }

    /** Once the change is drawn (React's next frame, after its commit). */
    #drawn(callback: () => void): void {
        afterNextRender(callback, { injector: this.#injector });
    }

    protected open(next: View): void {
        this.view.set(next);
        if (next === "steps") this.#drawn(() => this.palette()?.focusSearch());
        else if (next === "properties")
            this.#drawn(() => this.properties()?.focusName());
    }

    // Back on the canvas: the focus on the selected step, else on "Add step".
    protected back(): void {
        this.view.set("canvas");
        const step = this.selected()[0];
        if (step) this.#focusStep(step.id);
        else this.#drawn(() => this.addButton()?.nativeElement.focus());
    }

    #focusStep(nodeId: string): void {
        // Once the step is drawn and measured.
        this.#drawn(() =>
            requestAnimationFrame(() =>
                requestAnimationFrame(() =>
                    this.flowRef.current?.engine.run("focus-node", { nodeId }),
                ),
            ),
        );
    }

    // The middle of the canvas's view, as a flow point, moved along the
    // row until no step stands there.
    #freeSpot(): { x: number; y: number } {
        const engine = this.flowRef.current?.engine;
        if (!engine) return { x: 0, y: 0 };
        const size = engine.get("root-size");
        const { x, y, zoom } = engine.get("viewport");
        const spot = {
            x: (size.width / 2 - x) / zoom - STEP_SIZE.width / 2,
            y: (size.height / 2 - y) / zoom - STEP_SIZE.height / 2,
        };
        const taken = () =>
            this.model
                .get("all-nodes")
                .some(
                    (node) =>
                        Math.abs(node.position.x - spot.x) <
                            STEP_SIZE.width + 16 &&
                        Math.abs(node.position.y - spot.y) <
                            STEP_SIZE.height + 16,
                );
        for (let i = 0; i < 12 && taken(); i++) spot.x += STEP_SIZE.width + 32;
        return spot;
    }

    #place(template: StepTemplate, at?: { x: number; y: number }): void {
        const position = at
            ? {
                  x: at.x - STEP_SIZE.width / 2,
                  y: at.y - STEP_SIZE.height / 2,
              }
            : this.#freeSpot();
        const added = this.model.run("node.add", {
            type: template.kind,
            position,
            data: { ...template.data },
        } as FlowNodeInput<WorkflowTypes>);
        if (!added.ok) return;
        const { nodeId } = added.value;
        this.model.run("selection.set", { nodeIds: [nodeId] });
        this.statuses.set({});
        this.message.set(
            this.narrow()
                ? `${template.title} added. Connect it from its handles; Edit step opens its properties.`
                : `${template.title} added. Connect it from its handles; its properties are open.`,
        );
        this.#focusStep(nodeId);
    }

    // From the palette, by a press or the keyboard: narrow, back on the
    // canvas first, so the step lands in the middle of its view.
    protected add(template: StepTemplate): void {
        if (!this.narrow() || this.view() === "canvas") {
            this.#place(template);
            return;
        }
        this.view.set("canvas");
        this.#drawn(() => this.#place(template));
    }

    protected dropped(templateId: string, at: { x: number; y: number }): void {
        const template = STEP_TEMPLATES.find((t) => t.id === templateId);
        if (template) this.#place(template, at);
    }

    protected change(nodeId: string, patch: Record<string, unknown>): void {
        this.model.run("node.set-data", {
            nodeId,
            data: patch as NodeDataPatchOf<WorkflowTypes>,
        });
    }

    protected remove(nodeId: string): void {
        const label = this.model.get("node-by", { id: nodeId })?.data.label;
        this.model.run("node.remove", { nodeId });
        this.message.set(`${label ?? "Step"} deleted.`);
        if (this.narrow()) this.view.set("canvas");
        // The keyboard stays on the canvas: on the first step left.
        const first = this.model.get("all-nodes")[0];
        if (first) this.#focusStep(first.id);
        else this.#drawn(() => this.palette()?.focusSearch());
    }

    protected tidy(): void {
        const nodes = this.nodes();
        const positions = tidyPositions(nodes, this.edges());
        this.model.run("batch", {
            commands: nodes.map((node) => ({
                command: "node.move" as const,
                payload: {
                    nodeId: node.id,
                    position: positions.get(node.id) ?? node.position,
                },
            })),
        });
        requestAnimationFrame(() =>
            this.flowRef.current?.engine.run("fit-view", {
                padding: 0.12,
                maxZoom: 1,
                duration: 300,
            }),
        );
        this.message.set("Steps tidied into columns, in the order they run.");
    }

    protected validate(): void {
        this.validated.set(true);
        this.statuses.set({});
        const count = disconnectedSteps(this.nodes(), this.edges()).length;
        this.message.set(
            count === 0
                ? "Every step is connected."
                : `${count} ${count === 1 ? "step is" : "steps are"} not connected, marked in red.`,
        );
    }

    // A test run: from every trigger that is on, one step at a time, each
    // a request stand-in. A condition goes on by the branch the sample
    // record takes and skips the other; a step that is off is skipped and
    // passes the record on. It ends in a toast with the result.
    protected async run(): Promise<void> {
        const model = this.model;
        const triggers = this.nodes().filter(
            (node) => node.type === "trigger" && node.data.enabled,
        );
        if (triggers.length === 0) {
            this.message.set("Nothing to run: add a trigger, or turn one on.");
            this.toasts.add({
                title: "Nothing to run",
                description: "Add a trigger, or turn one on.",
                data: {
                    icon: LucideCircleAlert,
                    palette: "palette-danger",
                } satisfies ToastData,
            });
            return;
        }
        this.running.set(true);
        const status: Record<string, StepStatus> = {};
        const show = () => this.statuses.set({ ...status });
        const skip = (id: string) => {
            const queue = [id];
            while (queue.length > 0) {
                const next = queue.shift() as string;
                if (status[next]) continue;
                status[next] = "skipped";
                for (const edge of model.get("all-edges"))
                    if (edge.source === next) queue.push(edge.target);
            }
        };
        show();
        const queue = triggers.map((node) => node.id);
        while (queue.length > 0) {
            const id = queue.shift() as string;
            const node = model.get("node-by", { id });
            if (!node || (status[id] && status[id] !== "skipped")) continue;
            const edgesNow = model.get("all-edges");
            if (!node.data.enabled) {
                status[id] = "skipped";
                show();
                for (const edge of edgesNow)
                    if (edge.source === id) queue.push(edge.target);
                continue;
            }
            status[id] = "running";
            show();
            this.message.set(`Running ${node.data.label}…`);
            await runStep();
            status[id] = "done";
            const { next, skipped } = nextSteps(node, edgesNow);
            for (const edge of skipped) skip(edge.target);
            show();
            queue.push(...next.map((edge) => edge.target));
        }
        this.running.set(false);
        const done = Object.values(status).filter((s) => s === "done").length;
        const skipped = Object.values(status).filter(
            (s) => s === "skipped",
        ).length;
        const missed = model.get("all-nodes").length - done - skipped;
        const result = `${done} ${done === 1 ? "step" : "steps"} ran and ${skipped} ${skipped === 1 ? "was" : "were"} skipped for ${SAMPLE_LEAD.name}${missed > 0 ? `; ${missed} not reached` : ""}.`;
        this.message.set(`Test run finished: ${result}`);
        this.toasts.add({
            title: "Test run finished",
            description: result,
            data: {
                icon: LucideCircleCheck,
                palette: "palette-green",
            } satisfies ToastData,
        });
    }
}
