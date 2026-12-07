<script setup lang="ts">
import type { FlowEdge, FlowNode, FlowRef } from "@fragiola/flow-vue";
import { Trash2Icon } from "@lucide/vue";
import { onBeforeUnmount, shallowRef } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { iconOf, STEP_DRAG_TYPE, type StepStatus, summaryOf } from "#/blocks/builder-04/components/step-format";
import StepIcon from "#/blocks/builder-04/components/step-icon.vue";
import type { Features, WorkflowModel } from "#/blocks/builder-04/components/workflow-model";
import { KINDS, type WorkflowTypes } from "#/blocks/builder-04/data";
import { Flow } from "#/ui/flow";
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
// fell (the `drop-step` event, with the drop's flow point: React's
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
const props = defineProps<{
    model: WorkflowModel;
    flowRef: FlowRef<WorkflowTypes, Features>;
    statuses: Readonly<Record<string, StepStatus>>;
    loose: ReadonlySet<string>;
    /** a narrow canvas: a smaller minimap */
    compact: boolean;
}>();
const emit = defineEmits<{ dropStep: [templateId: string, at: { x: number; y: number }] }>();

// The steps' names, for a connection's: read from the model as it changes.
const nodes = shallowRef(props.model.get("all-nodes"));
onBeforeUnmount(props.model.subscribe(() => (nodes.value = props.model.get("all-nodes"))));
const labelOf = (id: string) => nodes.value.find((node) => node.id === id)?.data.label ?? id;

const step = (node: unknown) => node as Node;
const nameOf = (edge: unknown) => {
    const { source, target } = edge as Edge;
    return `${labelOf(source)} to ${labelOf(target)}`;
};
const branchOf = (edge: unknown) => {
    const handle = (edge as Edge).sourceHandle;
    return handle === "yes" ? "Yes" : handle === "no" ? "No" : undefined;
};

const over = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes(STEP_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
};
const drop = (event: DragEvent) => {
    const id = event.dataTransfer?.getData(STEP_DRAG_TYPE);
    const engine = props.flowRef.value?.engine;
    if (!id || !engine) return;
    event.preventDefault();
    emit("dropStep", id, engine.get("screen-to-flow", { x: event.clientX, y: event.clientY }));
};
</script>

<!-- The drop target of the palette's drag: a native drag and drop, which the
     canvas's own pointer gestures leave alone. -->
<template>
    <div class="h-full" @dragover="over" @drop="drop">
        <Flow.Root
            :model="props.model"
            :flow-ref="props.flowRef"
            :fit-view="{ padding: 0.12, maxZoom: 1 }"
            aria-label="Workflow canvas"
            class="h-full rounded-none border-0"
        >
            <Flow.Background />
            <Flow.Viewport>
                <Flow.Edges v-slot="{ edge }">
                    <Flow.Edge :edge="edge" :aria-label="nameOf(edge)">
                        <Flow.EdgeHit />
                        <Flow.EdgePath />
                        <Flow.EdgeLabel v-if="branchOf(edge)">{{ branchOf(edge) }}</Flow.EdgeLabel>
                        <Flow.ReconnectAnchor end="source" />
                        <Flow.ReconnectAnchor end="target" />
                        <Flow.EdgeToolbar :aria-label="`Connection ${nameOf(edge)}`">
                            <Clickable.Button
                                variant="ghost"
                                size="sm"
                                class="palette-danger"
                                @click="props.model.run('edge.remove', { edgeId: edge.id })"
                            >
                                <Trash2Icon aria-hidden="true" />Delete connection
                            </Clickable.Button>
                        </Flow.EdgeToolbar>
                    </Flow.Edge>
                </Flow.Edges>
                <Flow.Nodes v-slot="{ node }">
                    <Flow.Node
                        :node="node"
                        :aria-label="`${step(node).data.label}, ${KINDS[step(node).type].title.toLowerCase()}`"
                        :aria-invalid="props.loose.has(node.id) || undefined"
                        class="flex w-60 flex-col gap-2"
                    >
                        <span class="flex items-start gap-2.5">
                            <StepIcon :kind="step(node).type" :icon="iconOf(step(node))" :danger="props.loose.has(node.id)" />
                            <span class="flex min-w-0 flex-1 flex-col">
                                <span class="truncate font-medium">{{ step(node).data.label }}</span>
                                <span class="truncate text-xs text-palette-accent/85">{{ summaryOf(step(node)) }}</span>
                            </span>
                        </span>
                        <span class="flex items-center justify-between gap-2">
                            <span class="text-xs text-palette-accent/85">{{ KINDS[step(node).type].title }}</span>
                            <Badge v-if="props.statuses[node.id] === 'running'" class="palette-blue gap-1">
                                <Spinner aria-hidden class="size-icon-xs" />Running
                            </Badge>
                            <Badge v-else-if="props.statuses[node.id] === 'done'" class="palette-green">Done</Badge>
                            <Badge v-else-if="props.statuses[node.id] === 'skipped'" variant="outline">Skipped</Badge>
                            <Badge v-else-if="props.loose.has(node.id)" class="palette-danger">Not connected</Badge>
                            <Badge v-else-if="!step(node).data.enabled" variant="outline">Off</Badge>
                            <Badge v-else variant="outline">Ready</Badge>
                        </span>
                        <Flow.Handle v-if="step(node).type !== 'trigger'" type="target" side="top" :aria-label="`${step(node).data.label} input`" />
                        <template v-if="step(node).type === 'condition'">
                            <Flow.Handle
                                v-for="branch in BRANCHES"
                                :key="branch.id"
                                type="source"
                                side="bottom"
                                :handle-id="branch.id"
                                :aria-label="`${step(node).data.label}, ${branch.title}`"
                                :style="{ left: branch.at }"
                            />
                        </template>
                        <Flow.Handle v-else type="source" side="bottom" :aria-label="`${step(node).data.label} output`" />
                    </Flow.Node>
                </Flow.Nodes>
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
            <Flow.MiniMap :width="props.compact ? 120 : 180" :height="props.compact ? 80 : 120" />
        </Flow.Root>
    </div>
</template>
