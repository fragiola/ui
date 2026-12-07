<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type FieldOption,
    type QueryBuilderTypes,
    useRuleValue,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { type FieldLabels, fieldLabel } from "../labels";
import QueryBuilderBooleanValue from "./query-builder-boolean-value.vue";
import QueryBuilderListValue from "./query-builder-list-value.vue";
import QueryBuilderMultiselectValue from "./query-builder-multiselect-value.vue";
import QueryBuilderSelectValue from "./query-builder-select-value.vue";
import QueryBuilderTextValue from "./query-builder-text-value.vue";

// Value — a rule's value control: the editor the package calls for
// (`useRuleValue`: the field's datatype, the operator's arity and the value
// source decide it), each one a piece composed from the registry's fields:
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
// is the enclosing `QueryBuilder.Rule` unless given `rule-id`.
const props = withDefaults(
    defineProps<{
        /** The field configs, for the labels of a field compared with. */
        fields?: FieldLabels;
        /** The rule (default: the enclosing `QueryBuilder.Rule`). */
        ruleId?: string;
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Value" },
);

const { state, props: control, set } = useRuleValue<T>(() => props.ruleId);

const fieldText = (option: FieldOption) =>
    fieldLabel(props.fields, String(option.value));
</script>

<template>
    <QueryBuilderSelectValue
        v-if="state.valueSource === 'field'"
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
        :option-text="fieldText"
    />
    <template v-else-if="state.editor === 'none'" />
    <QueryBuilderSelectValue
        v-else-if="state.editor === 'select'"
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
    />
    <QueryBuilderMultiselectValue
        v-else-if="state.editor === 'multiselect'"
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
    />
    <QueryBuilderBooleanValue
        v-else-if="state.editor === 'checkbox'"
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
    />
    <QueryBuilderListValue
        v-else-if="state.arity === 'n'"
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
    />
    <QueryBuilderTextValue
        v-else
        :state="state"
        :control="control"
        :set="set"
        :name="props.ariaLabel"
        :class="cn(props.class)"
    />
</template>
