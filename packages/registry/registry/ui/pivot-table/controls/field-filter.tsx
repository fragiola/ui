"use client";

import {
    type DefaultTypes,
    type FieldName,
    type PivotTableTypes,
    useFieldFilter,
} from "@fragiola/pivot-table-react";
import { FunnelIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Popover } from "#/ui/popover";
import { keyLabel } from "../labels";

// A field's filter, on the registry's Popover: a funnel button that opens
// its search (Field + Input), its values with their counts as check boxes
// (Checkbox), "Only" beside each, and "Show all" — wired by the package's
// `useFieldFilter` (`filter.toggle-value`, `filter.only`, `filter.clear`;
// the search narrows the list, never the filter). The button is `checked`
// while a filter applies to the field.
//
// Put it inside its Field, after its label. Give it the field's `label`,
// which names the button ("Filter Region") and titles the popover — the
// name unless given.

type FieldFilterProps<T extends PivotTableTypes = DefaultTypes> = {
    /** The field. */
    field: FieldName<T>;
    /** The field's label (default: its name). */
    label?: string | undefined;
    className?: string | undefined;
};

const COUNT = new Intl.NumberFormat();

function FieldFilter<T extends PivotTableTypes = DefaultTypes>({
    field,
    label = String(field),
    className,
}: FieldFilterProps<T>) {
    const { state, toggle, only, clear, setSearch } = useFieldFilter<T>(field);
    return (
        <Popover.Root>
            <Popover.Trigger
                render={
                    <Clickable.Button
                        variant="icon"
                        shape="square"
                        size="xs"
                        data-checked={state.filtered ? "" : undefined}
                        aria-label={`Filter ${label}`}
                        className={cn(pivot.filterTrigger(), className)}
                    />
                }
            >
                <FunnelIcon aria-hidden />
            </Popover.Trigger>
            <Popover.Content className={pivot.filterContent()}>
                <Popover.Title>{label}</Popover.Title>
                <Field.Root>
                    <Field.Row>
                        <Input
                            aria-label={`Search ${label}`}
                            placeholder="Search"
                            value={state.search}
                            onValueChange={(text: string) => setSearch(text)}
                        />
                    </Field.Row>
                </Field.Root>
                <div className={pivot.filterValues()}>
                    {state.values.map(({ value, count, included }) => {
                        const name = keyLabel(value);
                        return (
                            <div
                                key={String(value)}
                                className={pivot.filterValue()}
                            >
                                <Field.ChoiceRoot>
                                    <Checkbox.Root
                                        checked={included}
                                        onCheckedChange={() => toggle(value)}
                                    >
                                        <Checkbox.Indicator />
                                    </Checkbox.Root>
                                    <Field.Label>
                                        {name}{" "}
                                        <span className={pivot.count()}>
                                            {COUNT.format(count)}
                                        </span>
                                    </Field.Label>
                                </Field.ChoiceRoot>
                                <Clickable.Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`Only ${name}`}
                                    onClick={() => only(value)}
                                >
                                    Only
                                </Clickable.Button>
                            </div>
                        );
                    })}
                </div>
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    disabled={!state.filtered}
                    onClick={clear}
                >
                    Show all
                </Clickable.Button>
            </Popover.Content>
        </Popover.Root>
    );
}

export { FieldFilter, type FieldFilterProps };
