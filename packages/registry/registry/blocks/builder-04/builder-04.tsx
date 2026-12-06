"use client";

import {
    type FlowNodeInput,
    type NodeDataPatchOf,
    useFlowRef,
} from "@fragiola/flow-react";
import {
    ArrowLeftIcon,
    CircleAlertIcon,
    CircleCheckIcon,
    PencilIcon,
    PlusIcon,
} from "lucide-react";
import {
    type ReactNode,
    useCallback,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { StepPalette } from "#/blocks/builder-04/components/step-palette";
import { StepProperties } from "#/blocks/builder-04/components/step-properties";
import { useNarrow } from "#/blocks/builder-04/components/use-narrow";
import {
    type StepStatus,
    WorkflowCanvas,
} from "#/blocks/builder-04/components/workflow-canvas";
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
import { Splitter } from "#/ui/splitter";
import { Toast, type ToastData } from "#/ui/toast";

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
// The block owns the workflow: a Flow model made once, read through its
// subscription. The package keeps no history, so there is no undo. Saving
// the workflow is the app's: "Export JSON" shows the document to store.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Builder04({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <WorkflowEditor className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

type View = "canvas" | "steps" | "properties";

// A new step's size before it is measured, to centre it where it lands.
const STEP_SIZE = { width: 240, height: 92 };

function WorkflowEditor({ className }: { className?: string }) {
    const toasts = Toast.useToastManager<ToastData>();
    const [root, narrow] = useNarrow<HTMLDivElement>(960);
    const [model] = useState(createWorkflow);
    const flowRef = useFlowRef<WorkflowTypes, Features>();
    const subscribe = useCallback(
        (changed: () => void) => model.subscribe(changed),
        [model],
    );
    const nodes = useSyncExternalStore(
        subscribe,
        () => model.get("all-nodes"),
        () => model.get("all-nodes"),
    );
    const edges = useSyncExternalStore(
        subscribe,
        () => model.get("all-edges"),
        () => model.get("all-edges"),
    );
    const selected = nodes.filter((node) => node.selected);
    const [statuses, setStatuses] = useState<Record<string, StepStatus>>({});
    // Once validated, the loose steps stay marked until they are connected.
    const [validated, setValidated] = useState(false);
    const loose = new Set(validated ? disconnectedSteps(nodes, edges) : []);
    const [running, setRunning] = useState(false);
    const [message, setMessage] = useState("");
    // Narrow, the one view shown, and what takes the focus when it opens.
    const [view, setView] = useState<View>("canvas");
    const search = useRef<HTMLInputElement>(null);
    const name = useRef<HTMLInputElement>(null);
    const addButton = useRef<HTMLButtonElement>(null);

    const json = JSON.stringify(
        {
            ...model.get("flow-json"),
            nodes: nodes.map(({ selected: _selected, ...node }) => node),
            edges: edges.map(({ selected: _selected, ...edge }) => edge),
        },
        null,
        2,
    );

    const open = (next: View) => {
        setView(next);
        const target = next === "steps" ? search : name;
        if (next !== "canvas")
            requestAnimationFrame(() => target.current?.focus());
    };
    // Back on the canvas: the focus on the selected step, else on "Add step".
    const back = () => {
        setView("canvas");
        const step = selected[0];
        if (step) focusStep(step.id);
        else requestAnimationFrame(() => addButton.current?.focus());
    };
    const focusStep = (nodeId: string) =>
        // Once the step is drawn and measured.
        requestAnimationFrame(() =>
            requestAnimationFrame(() =>
                flowRef.current?.engine.run("focus-node", { nodeId }),
            ),
        );

    // The middle of the canvas's view, as a flow point, moved along the
    // row until no step stands there.
    const freeSpot = () => {
        const engine = flowRef.current?.engine;
        if (!engine) return { x: 0, y: 0 };
        const size = engine.get("root-size");
        const { x, y, zoom } = engine.get("viewport");
        const spot = {
            x: (size.width / 2 - x) / zoom - STEP_SIZE.width / 2,
            y: (size.height / 2 - y) / zoom - STEP_SIZE.height / 2,
        };
        const taken = () =>
            model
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
    };

    const place = (template: StepTemplate, at?: { x: number; y: number }) => {
        const position = at
            ? {
                  x: at.x - STEP_SIZE.width / 2,
                  y: at.y - STEP_SIZE.height / 2,
              }
            : freeSpot();
        const added = model.run("node.add", {
            type: template.kind,
            position,
            data: { ...template.data },
        } as FlowNodeInput<WorkflowTypes>);
        if (!added.ok) return;
        const { nodeId } = added.value;
        model.run("selection.set", { nodeIds: [nodeId] });
        setStatuses({});
        setMessage(
            narrow
                ? `${template.title} added. Connect it from its handles; Edit step opens its properties.`
                : `${template.title} added. Connect it from its handles; its properties are open.`,
        );
        focusStep(nodeId);
    };
    // From the palette, by a press or the keyboard: narrow, back on the
    // canvas first, so the step lands in the middle of its view.
    const add = (template: StepTemplate) => {
        if (!narrow || view === "canvas") return place(template);
        setView("canvas");
        requestAnimationFrame(() => place(template));
    };
    const dropped = (templateId: string, at: { x: number; y: number }) => {
        const template = STEP_TEMPLATES.find((t) => t.id === templateId);
        if (template) place(template, at);
    };

    const change = (nodeId: string, patch: Record<string, unknown>) =>
        model.run("node.set-data", {
            nodeId,
            data: patch as NodeDataPatchOf<WorkflowTypes>,
        });
    const remove = (nodeId: string) => {
        const label = model.get("node-by", { id: nodeId })?.data.label;
        model.run("node.remove", { nodeId });
        setMessage(`${label ?? "Step"} deleted.`);
        if (narrow) setView("canvas");
        // The keyboard stays on the canvas: on the first step left.
        const first = model.get("all-nodes")[0];
        if (first) focusStep(first.id);
        else requestAnimationFrame(() => search.current?.focus());
    };

    const tidy = () => {
        const positions = tidyPositions(nodes, edges);
        model.run("batch", {
            commands: nodes.map((node) => ({
                command: "node.move" as const,
                payload: {
                    nodeId: node.id,
                    position: positions.get(node.id) ?? node.position,
                },
            })),
        });
        requestAnimationFrame(() =>
            flowRef.current?.engine.run("fit-view", {
                padding: 0.12,
                maxZoom: 1,
                duration: 300,
            }),
        );
        setMessage("Steps tidied into columns, in the order they run.");
    };

    const validate = () => {
        setValidated(true);
        setStatuses({});
        const count = disconnectedSteps(nodes, edges).length;
        setMessage(
            count === 0
                ? "Every step is connected."
                : `${count} ${count === 1 ? "step is" : "steps are"} not connected, marked in red.`,
        );
    };

    // A test run: from every trigger that is on, one step at a time, each
    // a request stand-in. A condition goes on by the branch the sample
    // record takes and skips the other; a step that is off is skipped and
    // passes the record on. It ends in a toast with the result.
    async function run() {
        const triggers = nodes.filter(
            (node) => node.type === "trigger" && node.data.enabled,
        );
        if (triggers.length === 0) {
            setMessage("Nothing to run: add a trigger, or turn one on.");
            toasts.add({
                title: "Nothing to run",
                description: "Add a trigger, or turn one on.",
                data: { icon: <CircleAlertIcon />, palette: "palette-danger" },
            });
            return;
        }
        setRunning(true);
        const status: Record<string, StepStatus> = {};
        const show = () => setStatuses({ ...status });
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
            setMessage(`Running ${node.data.label}…`);
            await runStep();
            status[id] = "done";
            const { next, skipped } = nextSteps(node, edgesNow);
            for (const edge of skipped) skip(edge.target);
            show();
            queue.push(...next.map((edge) => edge.target));
        }
        setRunning(false);
        const done = Object.values(status).filter((s) => s === "done").length;
        const skipped = Object.values(status).filter(
            (s) => s === "skipped",
        ).length;
        const missed = model.get("all-nodes").length - done - skipped;
        const result = `${done} ${done === 1 ? "step" : "steps"} ran and ${skipped} ${skipped === 1 ? "was" : "were"} skipped for ${SAMPLE_LEAD.name}${missed > 0 ? `; ${missed} not reached` : ""}.`;
        setMessage(`Test run finished: ${result}`);
        toasts.add({
            title: "Test run finished",
            description: result,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    const palette = <StepPalette onAdd={add} searchRef={search} />;
    const properties = (
        <StepProperties
            selected={selected}
            onChange={change}
            onRemove={remove}
            nameRef={name}
        />
    );
    const canvas = (
        <WorkflowCanvas
            model={model}
            flowRef={flowRef}
            statuses={statuses}
            loose={loose}
            compact={narrow}
            onDropStep={dropped}
        />
    );

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                <div className="flex min-w-0 flex-1 basis-48 flex-col">
                    <Text.Heading className="text-lg">
                        {WORKFLOW_TITLE}
                    </Text.Heading>
                    <p
                        role="status"
                        className="min-h-5 text-sm text-palette-accent/85"
                    >
                        {message}
                    </p>
                </div>
                <WorkflowToolbar
                    running={running}
                    json={json}
                    onTidy={tidy}
                    onValidate={validate}
                    onRun={run}
                />
            </header>
            {narrow ? (
                <div className="flex min-h-0 flex-1 flex-col">
                    {view !== "canvas" && (
                        <div className="min-h-0 flex-1 overflow-y-auto">
                            <div className="px-4 pt-3">
                                <BackButton onClick={back}>
                                    Back to the canvas
                                </BackButton>
                            </div>
                            {view === "steps" ? palette : properties}
                        </div>
                    )}
                    <div
                        className={cn(
                            "min-h-0 flex-1 flex-col",
                            view === "canvas" ? "flex" : "hidden",
                        )}
                    >
                        <div className="flex flex-wrap gap-2 border-b border-palette-line px-4 py-2">
                            <Clickable.Button
                                ref={addButton}
                                variant="outline"
                                size="sm"
                                onClick={() => open("steps")}
                            >
                                <PlusIcon aria-hidden="true" />
                                Add step
                            </Clickable.Button>
                            <Clickable.Button
                                variant="outline"
                                size="sm"
                                disabled={selected.length !== 1}
                                onClick={() => open("properties")}
                            >
                                <PencilIcon aria-hidden="true" />
                                Edit step
                            </Clickable.Button>
                        </div>
                        <div className="min-h-0 flex-1">{canvas}</div>
                    </div>
                </div>
            ) : (
                <Splitter.Group className="min-h-0 w-full flex-1">
                    <Splitter.Panel defaultSize="17rem" minSize="14rem">
                        <div className="h-full overflow-y-auto">{palette}</div>
                    </Splitter.Panel>
                    <Splitter.Separator aria-label="Resize the steps">
                        <Splitter.Grip />
                    </Splitter.Separator>
                    <Splitter.Panel minSize="20rem">{canvas}</Splitter.Panel>
                    <Splitter.Separator aria-label="Resize the properties">
                        <Splitter.Grip />
                    </Splitter.Separator>
                    <Splitter.Panel defaultSize="19rem" minSize="15rem">
                        <div className="h-full overflow-y-auto">
                            {properties}
                        </div>
                    </Splitter.Panel>
                </Splitter.Group>
            )}
        </div>
    );
}

function BackButton({
    onClick,
    children,
}: {
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Clickable.Button variant="ghost" size="sm" onClick={onClick}>
            <ArrowLeftIcon className="rtl:-scale-x-100" />
            {children}
        </Clickable.Button>
    );
}
