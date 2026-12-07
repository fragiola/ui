import type {
    FlowJson,
    FlowNodeInput,
    FlowTypes,
} from "@fragiola/flow-angular";

// The block's fixtures: the kinds of step a workflow is made of, the steps
// the palette offers, the workflow a new visitor starts with, the sample
// record a test run goes through, and the stand-in for the request that
// runs one step. No network and no persistence: where a workflow is saved
// and how its steps really run are the app's (the flow document from
// "Export JSON" is what `createFlowModel` loads back).

export type StepKind = "trigger" | "action" | "condition" | "delay";

export type TriggerSource = "form" | "schedule" | "webhook";
export type ActionApp = "email" | "slack" | "crm" | "http";
export type ConditionField = "plan" | "country" | "amount" | "source";
export type ConditionOperator = "is" | "is-not" | "contains" | "greater-than";
export type DelayUnit = "minute" | "hour" | "day";

type Common = { label: string; enabled: boolean };
export type TriggerData = Common & { source: TriggerSource; detail: string };
export type ActionData = Common & { app: ActionApp; target: string };
export type ConditionData = Common & {
    field: ConditionField;
    operator: ConditionOperator;
    value: string;
};
export type DelayData = Common & { amount: number; unit: DelayUnit };

// The flow's registry: one node type per kind of step, each with its data.
export interface WorkflowTypes extends FlowTypes {
    readonly nodes: {
        trigger: TriggerData;
        action: ActionData;
        condition: ConditionData;
        delay: DelayData;
    };
}

export const KINDS: Record<
    StepKind,
    { title: string; group: string; palette: string }
> = {
    trigger: { title: "Trigger", group: "Triggers", palette: "palette-blue" },
    action: { title: "Action", group: "Actions", palette: "palette-green" },
    condition: {
        title: "Condition",
        group: "Conditions",
        palette: "palette-purple",
    },
    delay: { title: "Delay", group: "Delays", palette: "palette-orange" },
};

export const KIND_ORDER: StepKind[] = [
    "trigger",
    "action",
    "condition",
    "delay",
];

export const TRIGGER_SOURCES: Record<
    TriggerSource,
    { title: string; detail: string }
> = {
    form: { title: "Form submitted", detail: "Form" },
    schedule: { title: "Schedule", detail: "Repeats" },
    webhook: { title: "Webhook", detail: "Path" },
};

export const ACTION_APPS: Record<ActionApp, { title: string; target: string }> =
    {
        email: { title: "Send email", target: "To" },
        slack: { title: "Post to Slack", target: "Channel" },
        crm: { title: "Update CRM record", target: "Object" },
        http: { title: "HTTP request", target: "URL" },
    };

export const CONDITION_FIELDS: Record<ConditionField, string> = {
    plan: "Plan",
    country: "Country",
    amount: "Deal amount",
    source: "Lead source",
};

export const CONDITION_OPERATORS: Record<ConditionOperator, string> = {
    is: "is",
    "is-not": "is not",
    contains: "contains",
    "greater-than": "is greater than",
};

export const DELAY_UNITS: Record<DelayUnit, string> = {
    minute: "Minutes",
    hour: "Hours",
    day: "Days",
};

// What the palette offers: a ready step of each kind, searchable by its
// title and its kind's name. Its data is a new node's.
export type StepTemplate = {
    id: string;
    title: string;
    description: string;
} & (
    | { kind: "trigger"; data: TriggerData }
    | { kind: "action"; data: ActionData }
    | { kind: "condition"; data: ConditionData }
    | { kind: "delay"; data: DelayData }
);

export const STEP_TEMPLATES: StepTemplate[] = [
    {
        id: "form",
        kind: "trigger",
        title: "Form submitted",
        description: "Starts when someone sends a form",
        data: {
            label: "Form submitted",
            enabled: true,
            source: "form",
            detail: "Contact form",
        },
    },
    {
        id: "schedule",
        kind: "trigger",
        title: "Schedule",
        description: "Starts at a time that repeats",
        data: {
            label: "Every Monday",
            enabled: true,
            source: "schedule",
            detail: "Mondays at 9:00",
        },
    },
    {
        id: "webhook",
        kind: "trigger",
        title: "Webhook",
        description: "Starts when another app calls it",
        data: {
            label: "Webhook received",
            enabled: true,
            source: "webhook",
            detail: "/hooks/orders",
        },
    },
    {
        id: "email",
        kind: "action",
        title: "Send email",
        description: "Emails a person or a list",
        data: {
            label: "Send email",
            enabled: true,
            app: "email",
            target: "{{lead.email}}",
        },
    },
    {
        id: "slack",
        kind: "action",
        title: "Post to Slack",
        description: "Posts a message in a channel",
        data: {
            label: "Post to Slack",
            enabled: true,
            app: "slack",
            target: "#general",
        },
    },
    {
        id: "crm",
        kind: "action",
        title: "Update CRM record",
        description: "Creates or changes a record",
        data: {
            label: "Update CRM record",
            enabled: true,
            app: "crm",
            target: "Leads",
        },
    },
    {
        id: "http",
        kind: "action",
        title: "HTTP request",
        description: "Calls a URL with the record",
        data: {
            label: "HTTP request",
            enabled: true,
            app: "http",
            target: "https://api.example.com/leads",
        },
    },
    {
        id: "if",
        kind: "condition",
        title: "If / else",
        description: "Splits the path in two",
        data: {
            label: "If / else",
            enabled: true,
            field: "country",
            operator: "is",
            value: "Portugal",
        },
    },
    {
        id: "wait",
        kind: "delay",
        title: "Wait",
        description: "Pauses before the next step",
        data: { label: "Wait", enabled: true, amount: 1, unit: "hour" },
    },
];

export const WORKFLOW_TITLE = "Lead follow-up";

/** Where the rows of a tidied workflow stand apart (one per depth), in flow units. */
export const ROW_GAP = 160;
/** Where the steps of one row stand apart, in flow units. */
export const COLUMN_GAP = 290;

const START_NODES: FlowNodeInput<WorkflowTypes>[] = [
    {
        id: "step-1",
        type: "trigger",
        position: { x: 0, y: 0 },
        data: {
            label: "Contact form sent",
            enabled: true,
            source: "form",
            detail: "Contact form",
        },
    },
    {
        id: "step-2",
        type: "action",
        position: { x: 0, y: ROW_GAP },
        data: {
            label: "Create lead",
            enabled: true,
            app: "crm",
            target: "Leads",
        },
    },
    {
        id: "step-3",
        type: "condition",
        position: { x: 0, y: ROW_GAP * 2 },
        data: {
            label: "Enterprise plan?",
            enabled: true,
            field: "plan",
            operator: "is",
            value: "Enterprise",
        },
    },
    {
        id: "step-4",
        type: "action",
        position: { x: -COLUMN_GAP / 2, y: ROW_GAP * 3 },
        data: {
            label: "Notify sales",
            enabled: true,
            app: "slack",
            target: "#sales",
        },
    },
    {
        id: "step-5",
        type: "delay",
        position: { x: COLUMN_GAP / 2, y: ROW_GAP * 3 },
        data: { label: "Wait two days", enabled: true, amount: 2, unit: "day" },
    },
    {
        id: "step-6",
        type: "action",
        position: { x: COLUMN_GAP / 2, y: ROW_GAP * 4 },
        data: {
            label: "Send follow-up",
            enabled: true,
            app: "email",
            target: "{{lead.email}}",
        },
    },
];

/** The workflow a new visitor starts with, as `createFlowModel` takes it. */
export const START_WORKFLOW: FlowJson<WorkflowTypes> = {
    version: 1,
    nodes: START_NODES,
    edges: [
        {
            id: "edge-1",
            type: "smoothstep",
            source: "step-1",
            target: "step-2",
        },
        {
            id: "edge-2",
            type: "smoothstep",
            source: "step-2",
            target: "step-3",
        },
        {
            id: "edge-3",
            type: "smoothstep",
            source: "step-3",
            sourceHandle: "yes",
            target: "step-4",
        },
        {
            id: "edge-4",
            type: "smoothstep",
            source: "step-3",
            sourceHandle: "no",
            target: "step-5",
        },
        {
            id: "edge-5",
            type: "smoothstep",
            source: "step-5",
            target: "step-6",
        },
    ],
};

/** The record a test run goes through: what a trigger would hand it. */
export const SAMPLE_LEAD: Record<ConditionField, string> & { name: string } = {
    name: "Ada Lovelace",
    plan: "Enterprise",
    country: "United Kingdom",
    amount: "1200",
    source: "Website",
};

/** Whether a condition holds for the sample record. */
export function conditionHolds(data: ConditionData) {
    const actual = SAMPLE_LEAD[data.field].toLowerCase();
    const wanted = data.value.trim().toLowerCase();
    switch (data.operator) {
        case "is":
            return actual === wanted;
        case "is-not":
            return actual !== wanted;
        case "contains":
            return actual.includes(wanted);
        case "greater-than":
            return Number(actual) > Number(wanted);
    }
}

/** Stands in for the request that runs one step of a test run. */
export function runStep() {
    return new Promise<void>((resolve) => setTimeout(resolve, 450));
}
