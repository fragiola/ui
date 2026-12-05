"use client";

import { field } from "#/families/field";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Combobox } from "#/ui/combobox";
import { flatOptions, optionLabel } from "../labels";
import type { TextValueProps } from "./text-value";

// Several of a field's values (`in`, `notIn` on a `select` field): the
// registry's multiple Combobox, each chosen value a chip with its remove
// button, the input filtering the options. As SelectValue, it holds each
// option's place and the rule gets the values themselves.
function MultiselectValue({
    state,
    control,
    set,
    name,
    className,
}: TextValueProps) {
    const options = flatOptions(state.options);
    const items = options.map((option, index) => ({
        value: String(index),
        label: optionLabel(option),
    }));
    const chosen = Array.isArray(state.value) ? state.value : [];
    const value = items
        .filter((_, index) =>
            chosen.some((each) => Object.is(each, options[index]?.value)),
        )
        .map((item) => item.value);
    const labelOf = (index: string) => items[Number(index)]?.label ?? index;
    // the part's attributes on the box; its input is named, not marked
    const {
        disabled: _disabled,
        "aria-invalid": _invalid,
        ...attributes
    } = control;
    return (
        <Combobox.Root
            multiple
            items={items}
            value={value}
            disabled={state.disabled}
            onValueChange={(next: string[]) =>
                set(
                    next.flatMap((index) => {
                        const option = options[Number(index)];
                        return option ? [option.value] : [];
                    }),
                )
            }
        >
            <Combobox.Chips
                {...attributes}
                className={cn(
                    field.row(),
                    query.chips(),
                    query.value(),
                    className,
                )}
            >
                <Combobox.Value>
                    {(values: string[]) => (
                        <>
                            {values.map((index) => (
                                <Combobox.Chip key={index}>
                                    {labelOf(index)}
                                    <Combobox.ChipRemove
                                        aria-label={`Remove ${labelOf(index)}`}
                                    />
                                </Combobox.Chip>
                            ))}
                            <Combobox.Input aria-label={name} />
                        </>
                    )}
                </Combobox.Value>
            </Combobox.Chips>
            <Combobox.Content>
                <Combobox.List>
                    {(item: { value: string; label: string }) => (
                        <Combobox.Item key={item.value} value={item.value}>
                            {item.label}
                        </Combobox.Item>
                    )}
                </Combobox.List>
                <Combobox.Empty>No match.</Combobox.Empty>
            </Combobox.Content>
        </Combobox.Root>
    );
}

export { MultiselectValue };
