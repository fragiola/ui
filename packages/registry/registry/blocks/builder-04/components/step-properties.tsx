"use client";

import type { FlowNode } from "@fragiola/flow-react";
import { MousePointerClickIcon, Trash2Icon } from "lucide-react";
import { type Ref, useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconOf, StepIcon } from "#/blocks/builder-04/components/step-icon";
import {
    ACTION_APPS,
    CONDITION_FIELDS,
    CONDITION_OPERATORS,
    DELAY_UNITS,
    KINDS,
    TRIGGER_SOURCES,
    type WorkflowTypes,
} from "#/blocks/builder-04/data";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { NumberField } from "#/ui/number-field";
import { Select } from "#/ui/select";
import { Switch } from "#/ui/switch";

type Node = FlowNode<WorkflowTypes>;
// A shallow patch of the selected step's data.
type Patch = Record<string, string | number | boolean>;

function TextField({
    label,
    value,
    onChange,
    inputRef,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    inputRef?: Ref<HTMLInputElement>;
}) {
    return (
        <Field.Root>
            <Field.Label>{label}</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Input
                        ref={inputRef}
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                    />
                </Field.Body>
            </Field.Row>
        </Field.Root>
    );
}

function Choice<K extends string>({
    label,
    items,
    value,
    onChange,
    className,
}: {
    label: string;
    items: Record<K, string>;
    value: K;
    onChange: (value: K) => void;
    className?: string;
}) {
    return (
        <Field.Root className={className}>
            <Field.Label>{label}</Field.Label>
            <Select.Root
                items={items}
                value={value}
                onValueChange={(next) => onChange(String(next) as K)}
            >
                <Select.Trigger className="w-full">
                    <Select.Value />
                </Select.Trigger>
                <Select.Content>
                    {(Object.entries(items) as [K, string][]).map(
                        ([key, title]) => (
                            <Select.Item key={key} value={key}>
                                {title}
                            </Select.Item>
                        ),
                    )}
                </Select.Content>
            </Select.Root>
        </Field.Root>
    );
}

const titles = <K extends string>(
    record: Record<K, { title: string }>,
): Record<K, string> =>
    Object.fromEntries(
        Object.entries(record).map(([key, value]) => [
            key,
            (value as { title: string }).title,
        ]),
    ) as Record<K, string>;

// The fields of a step's own kind: where a trigger starts, which app an
// action uses and on what, a condition's field and test (a pair of
// selects) and the value it compares, a delay's length and unit.
function KindFields({
    node,
    onChange,
}: {
    node: Node;
    onChange: (patch: Patch) => void;
}) {
    switch (node.type) {
        case "trigger":
            return (
                <>
                    <Choice
                        label="Starts on"
                        items={titles(TRIGGER_SOURCES)}
                        value={node.data.source}
                        onChange={(source) => onChange({ source })}
                    />
                    <TextField
                        label={TRIGGER_SOURCES[node.data.source].detail}
                        value={node.data.detail}
                        onChange={(detail) => onChange({ detail })}
                    />
                </>
            );
        case "action":
            return (
                <>
                    <Choice
                        label="App"
                        items={titles(ACTION_APPS)}
                        value={node.data.app}
                        onChange={(app) => onChange({ app })}
                    />
                    <TextField
                        label={ACTION_APPS[node.data.app].target}
                        value={node.data.target}
                        onChange={(target) => onChange({ target })}
                    />
                </>
            );
        case "condition":
            return (
                <>
                    <div className="grid grid-cols-1 gap-3 @xs:grid-cols-2">
                        <Choice
                            label="Field"
                            items={CONDITION_FIELDS}
                            value={node.data.field}
                            onChange={(field) => onChange({ field })}
                        />
                        <Choice
                            label="Test"
                            items={CONDITION_OPERATORS}
                            value={node.data.operator}
                            onChange={(operator) => onChange({ operator })}
                        />
                    </div>
                    <TextField
                        label="Value"
                        value={node.data.value}
                        onChange={(value) => onChange({ value })}
                    />
                    <p className="text-xs text-palette-accent/85">
                        Yes leads on from the step's bottom left handle, no from
                        its bottom right one.
                    </p>
                </>
            );
        case "delay":
            return (
                <div className="grid grid-cols-1 gap-3 @xs:grid-cols-2">
                    <Field.Root>
                        <Field.Label>Wait for</Field.Label>
                        <NumberField.Root
                            value={node.data.amount}
                            min={1}
                            max={90}
                            onValueChange={(amount) => {
                                if (amount !== null) onChange({ amount });
                            }}
                        >
                            <NumberField.Group>
                                <NumberField.Decrement />
                                <Field.Body>
                                    <NumberField.Input />
                                </Field.Body>
                                <NumberField.Increment />
                            </NumberField.Group>
                        </NumberField.Root>
                    </Field.Root>
                    <Choice
                        label="Unit"
                        items={DELAY_UNITS}
                        value={node.data.unit}
                        onChange={(unit) => onChange({ unit })}
                    />
                </div>
            );
    }
}

// The selected step's properties: its name, the fields of its kind, and
// whether it is on (a step that is off is skipped by a run). Every change
// is the step's at once: the card on the canvas and the JSON follow.
export function StepProperties({
    selected,
    onChange,
    onRemove,
    nameRef,
}: {
    /** the selected steps (the panel edits one) */
    selected: readonly Node[];
    onChange: (nodeId: string, patch: Patch) => void;
    onRemove: (nodeId: string) => void;
    nameRef?: Ref<HTMLInputElement>;
}) {
    const titleId = useId();
    const enabledId = useId();
    const node = selected.length === 1 ? selected[0] : undefined;
    return (
        <aside
            aria-labelledby={titleId}
            className="@container flex flex-col gap-4 p-4"
        >
            <h2
                id={titleId}
                className="flex items-center gap-2 text-sm font-medium"
            >
                {node ? (
                    <>
                        <StepIcon kind={node.type} icon={iconOf(node)} />
                        {KINDS[node.type].title} properties
                    </>
                ) : (
                    "Properties"
                )}
            </h2>
            {node ? (
                <>
                    <TextField
                        label="Name"
                        value={node.data.label}
                        inputRef={nameRef}
                        onChange={(label) => onChange(node.id, { label })}
                    />
                    <KindFields
                        node={node}
                        onChange={(patch) => onChange(node.id, patch)}
                    />
                    <Field.ChoiceRoot>
                        <Switch.Root
                            id={enabledId}
                            checked={node.data.enabled}
                            onCheckedChange={(enabled) =>
                                onChange(node.id, { enabled })
                            }
                        >
                            <Switch.Thumb />
                        </Switch.Root>
                        <Field.Label htmlFor={enabledId}>
                            Step is on
                        </Field.Label>
                    </Field.ChoiceRoot>
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        className="palette-danger self-start"
                        onClick={() => onRemove(node.id)}
                    >
                        <Trash2Icon aria-hidden="true" />
                        Delete step
                    </Clickable.Button>
                </>
            ) : (
                <Empty.Root>
                    <Empty.Header>
                        <Empty.Icon>
                            <MousePointerClickIcon aria-hidden="true" />
                        </Empty.Icon>
                        <Empty.Title>
                            {selected.length > 1
                                ? `${selected.length} steps selected`
                                : "No step selected"}
                        </Empty.Title>
                        <Empty.Description>
                            Select one step on the canvas to change its name,
                            its settings and whether it is on.
                        </Empty.Description>
                    </Empty.Header>
                </Empty.Root>
            )}
        </aside>
    );
}
