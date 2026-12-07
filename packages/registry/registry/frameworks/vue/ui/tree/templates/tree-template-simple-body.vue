<script setup lang="ts">
import { type AnyTypes, type ItemOf, useTree } from "@fragiola/tree-vue";
import DropIndicator from "../tree-drop-indicator.vue";
import Empty from "../tree-empty.vue";
import LiveRegion from "../tree-live-region.vue";
import { Items, VirtualItems } from "../parts";
import TreeTemplateSimpleItem from "./tree-template-simple-item.vue";

// Inside the root: the model is there, and so are its features.
const props = defineProps<{ empty?: string }>();

defineSlots<{
    icon?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
    label?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
    empty?: () => unknown;
}>();

const { model } = useTree();
const installed = new Set(model.get("features").map(({ name }) => name));
const show = {
    checkboxes: installed.has("checkboxes"),
    rename: installed.has("rename"),
    async: installed.has("async-children"),
    flat: installed.has("virtualization"),
};
const dropIndicator = installed.has("drag-and-drop") || installed.has("foreign-drop");
</script>

<template>
    <VirtualItems v-if="show.flat" v-slot="{ item }">
        <TreeTemplateSimpleItem :item="item" :show="show">
            <template v-if="$slots.icon" #icon="scope"><slot name="icon" v-bind="scope" /></template>
            <template v-if="$slots.label" #label="scope"><slot name="label" v-bind="scope" /></template>
        </TreeTemplateSimpleItem>
    </VirtualItems>
    <Items v-else v-slot="{ item }">
        <TreeTemplateSimpleItem :item="item" :show="show">
            <template v-if="$slots.icon" #icon="scope"><slot name="icon" v-bind="scope" /></template>
            <template v-if="$slots.label" #label="scope"><slot name="label" v-bind="scope" /></template>
        </TreeTemplateSimpleItem>
    </Items>
    <DropIndicator v-if="dropIndicator" />
    <Empty v-if="$slots.empty"><slot name="empty" /></Empty>
    <Empty v-else-if="props.empty !== undefined">{{ props.empty }}</Empty>
    <Empty v-else />
    <LiveRegion />
</template>
