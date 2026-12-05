"use client";

import {
    type QueryBuilderTypes,
    useRuleValue,
} from "@fragiola/query-builder-react";
import { type FieldLabels, fieldLabel } from "../labels";
import { BooleanValue } from "./boolean-value";
import { ListValue } from "./list-value";
import { MultiselectValue } from "./multiselect-value";
import { SelectValue } from "./select-value";
import { TextValue } from "./text-value";

// A rule's value control: the editor the package calls for (`useRuleValue`:
// the field's datatype, the operator's arity and the value source decide
// it), each one a piece composed from the registry's fields:
//
//   text, number, date   TextValue: Input in a Field frame (two for between)
//                        — ListValue, a Tags Input, for a list (`in`)
//   select               SelectValue: Select
//   multiselect          MultiselectValue: a multiple Combobox with chips
//   checkbox             BooleanValue: Switch
//   none                 nothing (a null check takes no value)
//
// Another field as the source is a SelectValue over the fields it may name,
// each shown by its label in `fields`. Typing re-renders this control only
// (the package's rule). Named "Value" unless given an `aria-label`. The rule
// is the enclosing `QueryBuilder.Rule` unless given `ruleId`.
function Value<T extends QueryBuilderTypes = QueryBuilderTypes>({
    fields,
    ruleId,
    "aria-label": name = "Value",
    className,
}: {
    /** The field configs, for the labels of a field compared with. */
    fields?: FieldLabels | undefined;
    /** The rule (default: the enclosing `QueryBuilder.Rule`). */
    ruleId?: string | undefined;
    "aria-label"?: string | undefined;
    className?: string | undefined;
}) {
    const { state, props, set } = useRuleValue<T>(ruleId);
    const piece = { state, control: props, set, name, className };
    if (state.valueSource === "field") {
        return (
            <SelectValue
                {...piece}
                optionText={(option) =>
                    fieldLabel(fields, String(option.value))
                }
            />
        );
    }
    switch (state.editor) {
        case "none":
            return null;
        case "select":
            return <SelectValue {...piece} />;
        case "multiselect":
            return <MultiselectValue {...piece} />;
        case "checkbox":
            return <BooleanValue {...piece} />;
        default:
            return state.arity === "n" ? (
                <ListValue {...piece} />
            ) : (
                <TextValue {...piece} />
            );
    }
}

export { Value };
