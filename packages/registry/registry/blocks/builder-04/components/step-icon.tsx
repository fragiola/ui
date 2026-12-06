"use client";

import type { FlowNode } from "@fragiola/flow-react";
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
} from "lucide-react";
import {
    type ActionApp,
    type ActionData,
    KINDS,
    type StepKind,
    type StepTemplate,
    type TriggerData,
    type TriggerSource,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { cn } from "#/lib/cn";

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
export function iconOf(step: FlowNode<WorkflowTypes> | StepTemplate) {
    const kind = "kind" in step ? step.kind : step.type;
    const data = step.data as Partial<TriggerData & ActionData>;
    if (kind === "trigger" && data.source) return SOURCE_ICONS[data.source];
    if (kind === "action" && data.app) return APP_ICONS[data.app];
    return kind === "condition" ? GitForkIcon : HourglassIcon;
}

// A step's icon on a tile in its kind's colour (a recessed adornment, its
// palette's `soft`): blue triggers, green actions, purple conditions,
// orange delays, and danger while the validation finds the step loose.
export function StepIcon({
    kind,
    icon: Icon,
    danger = false,
}: {
    kind: StepKind;
    icon: LucideIcon;
    danger?: boolean;
}) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                danger ? "palette-danger" : KINDS[kind].palette,
                "grid size-8 shrink-0 place-items-center rounded-md bg-palette-soft text-palette-accent",
            )}
        >
            <Icon className="size-icon" />
        </span>
    );
}
