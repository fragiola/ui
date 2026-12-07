<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type QueryBuilderTypes,
    useRuleField,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { type FieldLabels, fieldLabel } from "../labels";
import QueryBuilderNameSelect from "./query-builder-name-select.vue";

// FieldSelect — the field control. Its options are every configured field,
// each shown by its `label` in `fields` (the configs given to
// createQueryBuilderModel), else its name: the model keeps no label to read
// back. Reads its rule from the enclosing `QueryBuilder.Rule` unless given
// `rule-id`. Named "Field" unless given an `aria-label`.
const props = withDefaults(
    defineProps<{
        /** The field configs, for their labels (`{ name, label }`). */
        fields?: FieldLabels;
        /** The rule (default: the enclosing `QueryBuilder.Rule`). */
        ruleId?: string;
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Field" },
);

const { state, props: control, set } = useRuleField<T>(() => props.ruleId);
</script>

<template>
    <QueryBuilderNameSelect
        :control="control"
        :value="state.field"
        :names="state.fields"
        :label="(name: string) => fieldLabel(props.fields, name)"
        :aria-label="props.ariaLabel"
        :class="cn(props.class)"
        @change="(name: string) => set(name as T['field'])"
    />
</template>
