"use client";

import {
    type DefaultTypes,
    type FieldName,
    type PivotTableTypes,
    useValueControls,
} from "@fragiola/pivot-table-react";
import { ChevronDownIcon, TrashIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";
import { Popover } from "#/ui/popover";
import { Select } from "#/ui/select";
import {
    aggregatorLabel,
    type FieldLabels,
    fieldLabel,
    valueLabel,
} from "../labels";

// A value's menu, on the registry's Popover: its label ("Sum of Revenue")
// and a chevron open its aggregator (Select) and the fields it reads (a
// Select per input of the aggregator), and "Remove" — wired by the
// package's `useValueControls` (`value.set-aggregator`,
// `value.set-fields`, `value.remove`).
//
// Put it inside its Value. Give it the field configs with their labels
// (`{ name, label }`), which name the fields and the value; the aggregators
// are named by their English defaults (../labels.ts).

type ValueMenuProps = {
    /** The value. */
    valueId: string;
    /** The field configs, for their labels (`{ name, label }`). */
    fields?: FieldLabels | undefined;
    className?: string | undefined;
};

function ValueMenu<T extends PivotTableTypes = DefaultTypes>({
    valueId,
    fields,
    className,
}: ValueMenuProps) {
    const { state, setAggregator, setFields, remove } =
        useValueControls<T>(valueId);
    const { value, aggregator } = state;
    if (!value) return null;
    const label = valueLabel(fields, value);
    const inputs = aggregator?.inputs ?? 0;
    const aggregators = state.aggregators.map((each) => ({
        value: each.id,
        label: aggregatorLabel(each.id),
    }));
    const options = state.fields.map((each) => ({
        value: each.name as string,
        label: fieldLabel(fields, each.name),
    }));
    return (
        <Popover.Root>
            <Popover.Trigger
                render={
                    <Clickable.Button
                        variant="ghost"
                        size="xs"
                        className={cn(pivot.valueTrigger(), className)}
                    />
                }
            >
                <span className={pivot.fieldLabel()}>{label}</span>
                <ChevronDownIcon aria-hidden />
            </Popover.Trigger>
            <Popover.Content className={pivot.valueContent()}>
                <Popover.Title>{label}</Popover.Title>
                <Field.Root className={pivot.valuePicker()}>
                    <Field.Label>Aggregator</Field.Label>
                    <Select.Root
                        items={aggregators}
                        value={value.aggregator}
                        onValueChange={(next) => {
                            if (typeof next === "string") setAggregator(next);
                        }}
                    >
                        <Select.Trigger>
                            <Select.Value />
                        </Select.Trigger>
                        <Select.Content>
                            {aggregators.map((item) => (
                                <Select.Item
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </Select.Item>
                            ))}
                        </Select.Content>
                    </Select.Root>
                </Field.Root>
                {Array.from({ length: inputs }, (_, input) => (
                    // one picker per input of the aggregator, in order
                    // biome-ignore lint/suspicious/noArrayIndexKey: the input's place is its identity
                    <Field.Root key={input} className={pivot.valuePicker()}>
                        <Field.Label>
                            {inputs > 1 ? `Field ${input + 1}` : "Field"}
                        </Field.Label>
                        <Select.Root
                            items={options}
                            value={value.fields[input] ?? null}
                            onValueChange={(next) => {
                                if (typeof next !== "string") return;
                                const read = [...value.fields];
                                read[input] = next as FieldName<T>;
                                setFields(read);
                            }}
                        >
                            <Select.Trigger>
                                <Select.Value />
                            </Select.Trigger>
                            <Select.Content>
                                {options.map((item) => (
                                    <Select.Item
                                        key={item.value}
                                        value={item.value}
                                    >
                                        {item.label}
                                    </Select.Item>
                                ))}
                            </Select.Content>
                        </Select.Root>
                    </Field.Root>
                ))}
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    className={pivot.valueRemove()}
                    onClick={remove}
                >
                    <TrashIcon aria-hidden />
                    Remove
                </Clickable.Button>
            </Popover.Content>
        </Popover.Root>
    );
}

export { ValueMenu, type ValueMenuProps };
