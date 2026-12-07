<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type QueryBuilderTypes,
    useRuleValueSource,
    type ValueSource,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { type Labels, VALUE_SOURCE_LABELS, wordFor } from "../labels";
import QueryBuilderNameSelect from "./query-builder-name-select.vue";

// ValueSourceSelect — the value-source control: a value, or another field to
// compare with ("Value", "Field" unless `labels` names them). Rendered only
// when the rule's field allows more than one source (its `valueSources`).
// Reads its rule from the enclosing `QueryBuilder.Rule` unless given
// `rule-id`. Named "Value source" unless given an `aria-label`.
const props = withDefaults(
    defineProps<{
        /** Words for the sources (`value`, `field`): over the defaults. */
        labels?: Labels;
        /** The rule (default: the enclosing `QueryBuilder.Rule`). */
        ruleId?: string;
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Value source" },
);

const { state, props: control, set } = useRuleValueSource<T>(() => props.ruleId);
</script>

<template>
    <QueryBuilderNameSelect
        v-if="state.valueSources.length >= 2"
        :control="control"
        :value="state.valueSource"
        :names="state.valueSources"
        :label="(name: string) => wordFor(name, props.labels, VALUE_SOURCE_LABELS)"
        :aria-label="props.ariaLabel"
        :class="cn(props.class)"
        @change="(name: string) => set(name as ValueSource)"
    />
</template>
