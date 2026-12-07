<script setup lang="ts">
import { AddGroup, AddRule, Clone, Remove } from "../controls/actions";
import { CombinatorControl } from "../controls/combinator-control";
import type { FieldLabels } from "../labels";
import {
    Actions,
    DropIndicator,
    Empty,
    Group,
    Handle,
    Header,
    Not,
    Rules,
} from "../parts";
import QueryBuilderRuleRow from "./query-builder-rule-row.vue";

// A group of Template.Simple, and every group inside it (it renders itself
// for a child group): its header, its children, its empty state. Not
// exported (React's is a function of templates/simple.tsx).
const props = defineProps<{
    nodeId?: string;
    label: string;
    fields: FieldLabels;
    draggable: boolean;
}>();
</script>

<template>
    <Group :node-id="props.nodeId" :aria-label="props.label">
        <Header>
            <Handle :aria-label="props.label" />
            <CombinatorControl />
            <Not />
            <Actions>
                <AddRule />
                <AddGroup />
                <template v-if="props.nodeId !== undefined">
                    <Clone />
                    <Remove />
                </template>
            </Actions>
        </Header>
        <Rules v-slot="{ child }">
            <QueryBuilderGroupBlock
                v-if="child.type === 'group'"
                :node-id="child.id"
                label="Group"
                :fields="props.fields"
                :draggable="props.draggable"
            />
            <QueryBuilderRuleRow v-else :node-id="child.id" :fields="props.fields" :draggable="props.draggable" />
        </Rules>
        <Empty>No rules yet.<AddRule /><AddGroup /></Empty>
        <DropIndicator v-if="props.draggable" />
    </Group>
</template>
