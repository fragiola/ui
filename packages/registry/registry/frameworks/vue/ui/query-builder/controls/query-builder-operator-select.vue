<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type QueryBuilderTypes,
    useRuleOperator,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { type Labels, OPERATOR_LABELS, wordFor } from "../labels";
import QueryBuilderNameSelect from "./query-builder-name-select.vue";

// OperatorSelect — the operator control. Its options are the rule's field's
// operators, in English words ("is", "contains", "is between"…) unless
// `labels` names them; an operator of the app's own shows its name. Reads
// its rule from the enclosing `QueryBuilder.Rule` unless given `rule-id`.
// Named "Operator" unless given an `aria-label`.
const props = withDefaults(
    defineProps<{
        /** Words for operators, by name: over the English defaults. */
        labels?: Labels;
        /** The rule (default: the enclosing `QueryBuilder.Rule`). */
        ruleId?: string;
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Operator" },
);

const { state, props: control, set } = useRuleOperator<T>(() => props.ruleId);
</script>

<template>
    <QueryBuilderNameSelect
        :control="control"
        :value="state.operator"
        :names="state.operators"
        :label="(name: string) => wordFor(name, props.labels, OPERATOR_LABELS)"
        :aria-label="props.ariaLabel"
        :class="cn(props.class)"
        @change="(name: string) => set(name as T['operator'])"
    />
</template>
