<script setup lang="ts">
import { type FlowNodeInput, type NodeDataPatchOf, useFlowRef } from "@fragiola/flow-vue";
import { ArrowLeftIcon, CircleAlertIcon, CircleCheckIcon, PencilIcon, PlusIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, type HTMLAttributes, onBeforeUnmount, ref, shallowRef, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import type { StepStatus } from "#/blocks/builder-04/components/step-format";
import StepPalette from "#/blocks/builder-04/components/step-palette.vue";
import StepProperties from "#/blocks/builder-04/components/step-properties.vue";
import { useNarrow } from "#/blocks/builder-04/components/use-narrow";
import WorkflowCanvas from "#/blocks/builder-04/components/workflow-canvas.vue";
import { createWorkflow, disconnectedSteps, type Features, nextSteps, tidyPositions } from "#/blocks/builder-04/components/workflow-model";
import WorkflowToolbar from "#/blocks/builder-04/components/workflow-toolbar.vue";
import { runStep, SAMPLE_LEAD, STEP_TEMPLATES, type StepTemplate, WORKFLOW_TITLE, type WorkflowTypes } from "#/blocks/builder-04/data";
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
// The block owns the workflow: a Flow model made once (outside Vue's
// reactivity), read through its subscription. The package keeps no
// history, so there is no undo. Saving the workflow is the app's: "Export
// JSON" shows the document to store. The toasts' queue is the block's own
// (Toast.createToastManager), given to its Provider.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

type View = "canvas" | "steps" | "properties";

// A new step's size before it is measured, to centre it where it lands.
const STEP_SIZE = { width: 240, height: 92 };

const toasts = Toast.createToastManager<ToastData>();
const root = useTemplateRef<HTMLDivElement>("root");
const narrow = useNarrow(root, 960);
const model = createWorkflow();
const flowRef = useFlowRef<WorkflowTypes, Features>();
const nodes = shallowRef(model.get("all-nodes"));
const edges = shallowRef(model.get("all-edges"));
onBeforeUnmount(
    model.subscribe(() => {
        nodes.value = model.get("all-nodes");
        edges.value = model.get("all-edges");
    }),
);
const selected = computed(() => nodes.value.filter((node) => node.selected));
const statuses = ref<Record<string, StepStatus>>({});
// Once validated, the loose steps stay marked until they are connected.
const validated = ref(false);
const loose = computed(() => new Set(validated.value ? disconnectedSteps(nodes.value, edges.value) : []));
const running = ref(false);
const message = ref("");
// Narrow, the one view shown, and what takes the focus when it opens.
const view = ref<View>("canvas");
const palette = useTemplateRef<InstanceType<typeof StepPalette>>("palette");
const properties = useTemplateRef<InstanceType<typeof StepProperties>>("properties");
const addButton = useTemplateRef<ComponentPublicInstance>("addButton");

const json = computed(() =>
    JSON.stringify(
        {
            ...model.get("flow-json"),
            nodes: nodes.value.map(({ selected: _selected, ...node }) => node),
            edges: edges.value.map(({ selected: _selected, ...edge }) => edge),
        },
        null,
        2,
    ),
);

const focusSearch = () => palette.value?.focusSearch();
const open = (next: View) => {
    view.value = next;
    if (next !== "canvas") requestAnimationFrame(() => (next === "steps" ? focusSearch() : properties.value?.focusName()));
};
// Back on the canvas: the focus on the selected step, else on "Add step".
const back = () => {
    view.value = "canvas";
    const step = selected.value[0];
    if (step) focusStep(step.id);
    else requestAnimationFrame(() => (addButton.value?.$el as HTMLElement | undefined)?.focus());
};
const focusStep = (nodeId: string) =>
    // Once the step is drawn and measured.
    requestAnimationFrame(() => requestAnimationFrame(() => flowRef.value?.engine.run("focus-node", { nodeId })));

// The middle of the canvas's view, as a flow point, moved along the row
// until no step stands there.
const freeSpot = () => {
    const engine = flowRef.value?.engine;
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
                    Math.abs(node.position.x - spot.x) < STEP_SIZE.width + 16 &&
                    Math.abs(node.position.y - spot.y) < STEP_SIZE.height + 16,
            );
    for (let i = 0; i < 12 && taken(); i++) spot.x += STEP_SIZE.width + 32;
    return spot;
};

const place = (template: StepTemplate, at?: { x: number; y: number }) => {
    const position = at ? { x: at.x - STEP_SIZE.width / 2, y: at.y - STEP_SIZE.height / 2 } : freeSpot();
    const added = model.run("node.add", {
        type: template.kind,
        position,
        data: { ...template.data },
    } as FlowNodeInput<WorkflowTypes>);
    if (!added.ok) return;
    const { nodeId } = added.value;
    model.run("selection.set", { nodeIds: [nodeId] });
    statuses.value = {};
    message.value = narrow.value
        ? `${template.title} added. Connect it from its handles; Edit step opens its properties.`
        : `${template.title} added. Connect it from its handles; its properties are open.`;
    focusStep(nodeId);
};
// From the palette, by a press or the keyboard: narrow, back on the canvas
// first, so the step lands in the middle of its view.
const add = (template: StepTemplate) => {
    if (!narrow.value || view.value === "canvas") return place(template);
    view.value = "canvas";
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
    message.value = `${label ?? "Step"} deleted.`;
    if (narrow.value) view.value = "canvas";
    // The keyboard stays on the canvas: on the first step left.
    const first = model.get("all-nodes")[0];
    if (first) focusStep(first.id);
    else requestAnimationFrame(focusSearch);
};

const tidy = () => {
    const positions = tidyPositions(nodes.value, edges.value);
    model.run("batch", {
        commands: nodes.value.map((node) => ({
            command: "node.move" as const,
            payload: {
                nodeId: node.id,
                position: positions.get(node.id) ?? node.position,
            },
        })),
    });
    requestAnimationFrame(() =>
        flowRef.value?.engine.run("fit-view", {
            padding: 0.12,
            maxZoom: 1,
            duration: 300,
        }),
    );
    message.value = "Steps tidied into columns, in the order they run.";
};

const validate = () => {
    validated.value = true;
    statuses.value = {};
    const count = disconnectedSteps(nodes.value, edges.value).length;
    message.value =
        count === 0 ? "Every step is connected." : `${count} ${count === 1 ? "step is" : "steps are"} not connected, marked in red.`;
};

// A test run: from every trigger that is on, one step at a time, each a
// request stand-in. A condition goes on by the branch the sample record
// takes and skips the other; a step that is off is skipped and passes the
// record on. It ends in a toast with the result.
async function run() {
    const triggers = nodes.value.filter((node) => node.type === "trigger" && node.data.enabled);
    if (triggers.length === 0) {
        message.value = "Nothing to run: add a trigger, or turn one on.";
        toasts.add({
            title: "Nothing to run",
            description: "Add a trigger, or turn one on.",
            data: { icon: CircleAlertIcon, palette: "palette-danger" },
        });
        return;
    }
    running.value = true;
    const status: Record<string, StepStatus> = {};
    const show = () => {
        statuses.value = { ...status };
    };
    const skip = (id: string) => {
        const queue = [id];
        while (queue.length > 0) {
            const next = queue.shift() as string;
            if (status[next]) continue;
            status[next] = "skipped";
            for (const edge of model.get("all-edges")) if (edge.source === next) queue.push(edge.target);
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
            for (const edge of edgesNow) if (edge.source === id) queue.push(edge.target);
            continue;
        }
        status[id] = "running";
        show();
        message.value = `Running ${node.data.label}…`;
        await runStep();
        status[id] = "done";
        const { next, skipped } = nextSteps(node, edgesNow);
        for (const edge of skipped) skip(edge.target);
        show();
        queue.push(...next.map((edge) => edge.target));
    }
    running.value = false;
    const done = Object.values(status).filter((s) => s === "done").length;
    const skipped = Object.values(status).filter((s) => s === "skipped").length;
    const missed = model.get("all-nodes").length - done - skipped;
    const result = `${done} ${done === 1 ? "step" : "steps"} ran and ${skipped} ${skipped === 1 ? "was" : "were"} skipped for ${SAMPLE_LEAD.name}${missed > 0 ? `; ${missed} not reached` : ""}.`;
    message.value = `Test run finished: ${result}`;
    toasts.add({
        title: "Test run finished",
        description: result,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            ref="root"
            :class="cn('palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast', props.class)"
        >
            <header class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                <div class="flex min-w-0 flex-1 basis-48 flex-col">
                    <Text.Heading class="text-lg">{{ WORKFLOW_TITLE }}</Text.Heading>
                    <p role="status" class="min-h-5 text-sm text-palette-accent/85">{{ message }}</p>
                </div>
                <WorkflowToolbar :running="running" :json="json" @tidy="tidy" @validate="validate" @run="run" />
            </header>
            <div v-if="narrow" class="flex min-h-0 flex-1 flex-col">
                <div v-if="view !== 'canvas'" class="min-h-0 flex-1 overflow-y-auto">
                    <div class="px-4 pt-3">
                        <Clickable.Button variant="ghost" size="sm" @click="back">
                            <ArrowLeftIcon class="rtl:-scale-x-100" />Back to the canvas
                        </Clickable.Button>
                    </div>
                    <StepPalette v-if="view === 'steps'" ref="palette" @add="add" />
                    <StepProperties
                        v-else
                        ref="properties"
                        :selected="selected"
                        @change="change"
                        @remove="remove"
                    />
                </div>
                <div :class="cn('min-h-0 flex-1 flex-col', view === 'canvas' ? 'flex' : 'hidden')">
                    <div class="flex flex-wrap gap-2 border-b border-palette-line px-4 py-2">
                        <Clickable.Button ref="addButton" variant="outline" size="sm" @click="open('steps')">
                            <PlusIcon aria-hidden="true" />Add step
                        </Clickable.Button>
                        <Clickable.Button variant="outline" size="sm" :disabled="selected.length !== 1" @click="open('properties')">
                            <PencilIcon aria-hidden="true" />Edit step
                        </Clickable.Button>
                    </div>
                    <div class="min-h-0 flex-1">
                        <WorkflowCanvas
                            :model="model"
                            :flow-ref="flowRef"
                            :statuses="statuses"
                            :loose="loose"
                            :compact="narrow"
                            @drop-step="dropped"
                        />
                    </div>
                </div>
            </div>
            <Splitter.Group v-else class="min-h-0 w-full flex-1">
                <Splitter.Panel default-size="17rem" min-size="14rem">
                    <div class="h-full overflow-y-auto">
                        <StepPalette ref="palette" @add="add" />
                    </div>
                </Splitter.Panel>
                <Splitter.Separator aria-label="Resize the steps">
                    <Splitter.Grip />
                </Splitter.Separator>
                <Splitter.Panel min-size="20rem">
                    <WorkflowCanvas
                        :model="model"
                        :flow-ref="flowRef"
                        :statuses="statuses"
                        :loose="loose"
                        :compact="narrow"
                        @drop-step="dropped"
                    />
                </Splitter.Panel>
                <Splitter.Separator aria-label="Resize the properties">
                    <Splitter.Grip />
                </Splitter.Separator>
                <Splitter.Panel default-size="19rem" min-size="15rem">
                    <div class="h-full overflow-y-auto">
                        <StepProperties ref="properties" :selected="selected" @change="change" @remove="remove" />
                    </div>
                </Splitter.Panel>
            </Splitter.Group>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
