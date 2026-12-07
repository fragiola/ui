<script setup lang="ts">
import { Clone, Remove } from "../controls/actions";
import { FieldSelect, OperatorSelect, ValueSourceSelect } from "../controls/selects";
import type { FieldLabels } from "../labels";
import { Actions, DropIndicator, Rule } from "../parts";
import { Value } from "../values/value";
import QueryBuilderRuleHandle from "./query-builder-rule-handle.vue";

// A rule of Template.Simple: its handle, the field, operator, value-source
// and value controls, then Duplicate and Remove. Not exported (React's is a
// function of templates/simple.tsx).
const props = defineProps<{
    nodeId: string;
    fields: FieldLabels;
    draggable: boolean;
}>();
</script>

<template>
    <Rule :node-id="props.nodeId">
        <QueryBuilderRuleHandle :fields="props.fields" />
        <FieldSelect :fields="props.fields" />
        <OperatorSelect />
        <ValueSourceSelect />
        <Value :fields="props.fields" />
        <Actions>
            <Clone aria-label="Duplicate rule" />
            <Remove aria-label="Remove rule" />
        </Actions>
        <DropIndicator v-if="props.draggable" />
    </Rule>
</template>
