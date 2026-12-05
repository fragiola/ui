"use client";

import type { FieldOption } from "@fragiola/query-builder-react";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Select } from "#/ui/select";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// One of a field's values (a `select` field, or another field to compare
// with): the registry's Select over its options, each shown by its `label`
// (else its value), groups flattened. An option's value is any JSON scalar,
// so the Select holds each option's place and the rule gets the value
// itself. `optionText` names an option that has no label of its own: the
// field's label for another field.
function SelectValue({
    state,
    control,
    set,
    name,
    className,
    optionText = optionLabel,
}: TextValueProps & {
    optionText?: ((option: FieldOption) => string) | undefined;
}) {
    const options = flatOptions(state.options);
    const items = options.map((option, index) => ({
        value: String(index),
        label: optionText(option),
    }));
    const index = options.findIndex((option) =>
        Object.is(option.value, state.value),
    );
    return (
        <Select.Root
            items={items}
            value={index < 0 ? null : String(index)}
            disabled={state.disabled}
            onValueChange={(next) => {
                const option = options[Number(next)];
                if (next != null && option) set(option.value);
            }}
        >
            <Select.Trigger
                {...control}
                aria-label={name}
                className={cn(query.valueSelect(), className)}
            >
                <Select.Value placeholder="Choose…" />
            </Select.Trigger>
            <Select.Content>
                {items.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                        {item.label}
                    </Select.Item>
                ))}
            </Select.Content>
        </Select.Root>
    );
}

export { SelectValue };
