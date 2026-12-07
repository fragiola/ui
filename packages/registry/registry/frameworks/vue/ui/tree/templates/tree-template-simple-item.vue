<script setup lang="ts">
import type { AnyTypes, ItemOf } from "@fragiola/tree-vue";
import Checkbox from "../tree-checkbox.vue";
import Group from "../tree-group.vue";
import Item from "../tree-item.vue";
import ItemContent from "../tree-item-content.vue";
import Label from "../tree-label.vue";
import LoadError from "../tree-load-error.vue";
import Loading from "../tree-loading.vue";
import Rename from "../tree-rename.vue";
import Retry from "../tree-retry.vue";
import Toggle from "../tree-toggle.vue";

// One item of Template.Simple, its row and, recursively, its children. The
// `#label` and `#icon` slots are the template's, handed down.
defineProps<{
    item: ItemOf<AnyTypes>;
    show: { checkboxes: boolean; rename: boolean; async: boolean; flat: boolean };
}>();

defineSlots<{
    icon?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
    label?: (scope: { item: ItemOf<AnyTypes> }) => unknown;
}>();
</script>

<template>
    <Item :item="item" :aria-label="item.label">
        <ItemContent>
            <Toggle />
            <Checkbox v-if="show.checkboxes" :item="item" />
            <slot name="icon" :item="item" />
            <Label><slot name="label" :item="item">{{ item.label }}</slot></Label>
            <Rename v-if="show.rename" :item="item" />
        </ItemContent>
        <!-- a virtualized row's size is the window's: no status rows -->
        <template v-if="show.async && !show.flat">
            <Loading />
            <LoadError>Could not load.<Retry :item="item" /></LoadError>
        </template>
        <Group v-if="!show.flat" v-slot="{ item: child }">
            <TreeTemplateSimpleItem :item="child" :show="show">
                <template v-if="$slots.icon" #icon="scope"><slot name="icon" v-bind="scope" /></template>
                <template v-if="$slots.label" #label="scope"><slot name="label" v-bind="scope" /></template>
            </TreeTemplateSimpleItem>
        </Group>
    </Item>
</template>
