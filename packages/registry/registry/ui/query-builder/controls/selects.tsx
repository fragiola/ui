"use client";

import {
    type ControlResult,
    type QueryBuilderTypes,
    useRuleField,
    useRuleOperator,
    useRuleValueSource,
    type ValueSource,
} from "@fragiola/query-builder-react";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Select } from "#/ui/select";
import {
    type FieldLabels,
    fieldLabel,
    type Labels,
    OPERATOR_LABELS,
    VALUE_SOURCE_LABELS,
    wordFor,
} from "../labels";

// A rule's field, operator and value-source controls: the registry's Select
// (`field.row` + `popup` + `menu`), wired by the package's part hooks
// (`useRuleField`, `useRuleOperator`, `useRuleValueSource`). The trigger
// carries the part's attributes (`data-query-builder-part`, `data-node-id`)
// and its own `data-slot`. Choosing runs the part's command: a new field
// resets the operator and the value to the field's defaults, a new operator
// resets what no longer fits (the package's rules). Each reads its rule
// from the enclosing `QueryBuilder.Rule` unless given `ruleId`. Name it
// (`aria-label`): "Field", "Operator" and "Value source" unless given.

type SelectProps = {
    /** The rule (default: the enclosing `QueryBuilder.Rule`). */
    ruleId?: string | undefined;
    "aria-label"?: string | undefined;
    className?: string | undefined;
};

/** One of a few names, in words: the select every control here is. */
function NameSelect({
    control,
    value,
    names,
    label,
    onChange,
    "aria-label": ariaLabel,
    className,
}: {
    /** The part hook's props: its attributes and `disabled`. */
    control: ControlResult<unknown, unknown>["props"];
    value: string;
    names: readonly string[];
    label: (name: string) => string;
    onChange: (name: string) => void;
    "aria-label": string;
    className: string | undefined;
}) {
    const items = names.map((name) => ({ value: name, label: label(name) }));
    return (
        <Select.Root
            items={items}
            value={value}
            disabled={control.disabled}
            onValueChange={(next) => {
                if (typeof next === "string") onChange(next);
            }}
        >
            <Select.Trigger
                {...control}
                aria-label={ariaLabel}
                className={cn(query.select(), className)}
            >
                <Select.Value />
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

// The field control. Its options are every configured field, each shown by
// its `label` in `fields` (the configs given to createQueryBuilderModel),
// else its name: the model keeps no label to read back.
function FieldSelect<T extends QueryBuilderTypes = QueryBuilderTypes>({
    fields,
    ruleId,
    "aria-label": ariaLabel = "Field",
    className,
}: SelectProps & {
    /** The field configs, for their labels (`{ name, label }`). */
    fields?: FieldLabels | undefined;
}) {
    const { state, props, set } = useRuleField<T>(ruleId);
    return (
        <NameSelect
            control={props}
            value={state.field}
            names={state.fields}
            label={(name) => fieldLabel(fields, name)}
            aria-label={ariaLabel}
            className={className}
            onChange={(name) => set(name as T["field"])}
        />
    );
}

// The operator control. Its options are the rule's field's operators, in
// English words ("is", "contains", "is between"…) unless `labels` names
// them; an operator of the app's own shows its name.
function OperatorSelect<T extends QueryBuilderTypes = QueryBuilderTypes>({
    labels,
    ruleId,
    "aria-label": ariaLabel = "Operator",
    className,
}: SelectProps & {
    /** Words for operators, by name: over the English defaults. */
    labels?: Labels | undefined;
}) {
    const { state, props, set } = useRuleOperator<T>(ruleId);
    return (
        <NameSelect
            control={props}
            value={state.operator}
            names={state.operators}
            label={(name) => wordFor(name, labels, OPERATOR_LABELS)}
            aria-label={ariaLabel}
            className={className}
            onChange={(name) => set(name as T["operator"])}
        />
    );
}

// The value-source control: a value, or another field to compare with
// ("Value", "Field" unless `labels` names them). Rendered only when the
// rule's field allows more than one source (its `valueSources`).
function ValueSourceSelect<T extends QueryBuilderTypes = QueryBuilderTypes>({
    labels,
    ruleId,
    "aria-label": ariaLabel = "Value source",
    className,
}: SelectProps & {
    /** Words for the sources (`value`, `field`): over the defaults. */
    labels?: Labels | undefined;
}) {
    const { state, props, set } = useRuleValueSource<T>(ruleId);
    if (state.valueSources.length < 2) return null;
    return (
        <NameSelect
            control={props}
            value={state.valueSource}
            names={state.valueSources}
            label={(name) => wordFor(name, labels, VALUE_SOURCE_LABELS)}
            aria-label={ariaLabel}
            className={className}
            onChange={(name) => set(name as ValueSource)}
        />
    );
}

export { FieldSelect, OperatorSelect, ValueSourceSelect };
