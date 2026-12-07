import type { FlowNode } from "@fragiola/flow-vue";
import {
    CalendarClockIcon,
    ClipboardListIcon,
    DatabaseIcon,
    GitForkIcon,
    GlobeIcon,
    HourglassIcon,
    type LucideIcon,
    MailIcon,
    MessageSquareIcon,
    WebhookIcon,
} from "@lucide/vue";
import {
    ACTION_APPS,
    type ActionApp,
    type ActionData,
    CONDITION_FIELDS,
    CONDITION_OPERATORS,
    DELAY_UNITS,
    type StepTemplate,
    TRIGGER_SOURCES,
    type TriggerData,
    type TriggerSource,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";

// The plain values React's step-icon.tsx and workflow-canvas.tsx export
// beside their components (an SFC exports only its component): a step's
// icon, its one-line summary, the drag type of a palette step and where a
// step is in a test run.

type Node = FlowNode<WorkflowTypes>;

/** Where a step is in a test run. */
export type StepStatus = "running" | "done" | "skipped";

/** The drag type a palette step carries: its template's id. */
export const STEP_DRAG_TYPE = "application/x-workflow-step";

const SOURCE_ICONS: Record<TriggerSource, LucideIcon> = {
    form: ClipboardListIcon,
    schedule: CalendarClockIcon,
    webhook: WebhookIcon,
};

const APP_ICONS: Record<ActionApp, LucideIcon> = {
    email: MailIcon,
    slack: MessageSquareIcon,
    crm: DatabaseIcon,
    http: GlobeIcon,
};

/** A step's icon: its trigger's source, its action's app, or its kind's. */
export function iconOf(step: Node | StepTemplate) {
    const kind = "kind" in step ? step.kind : step.type;
    const data = step.data as Partial<TriggerData & ActionData>;
    if (kind === "trigger" && data.source) return SOURCE_ICONS[data.source];
    if (kind === "action" && data.app) return APP_ICONS[data.app];
    return kind === "condition" ? GitForkIcon : HourglassIcon;
}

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
