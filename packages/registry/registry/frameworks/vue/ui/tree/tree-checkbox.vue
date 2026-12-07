<script setup lang="ts">
import { type AnyTypes, type ItemOf, useTree, useTreeItem } from "@fragiola/tree-vue";
import type { CheckboxesFeature } from "@fragiola/tree-vue/checkboxes";
import type { HTMLAttributes } from "vue";
import { Checkbox as CheckboxBox } from "#/ui/checkbox";

// An item's check (the checkboxes() feature): the registry's Checkbox,
// controlled by the item's check state, toggling it on a press. As the
// package's checkboxes guide asks, it is hidden from assistive technology
// (the item says `aria-checked`, Space toggles it), never takes focus (a
// press focuses the item, so the arrows keep working) and never starts a
// drag or a selection (`data-tree-no-drag`). The item's check is toggled
// first; a consumer's `@checked-change` runs after.
const props = defineProps<{
    /** The item whose check it shows and toggles. */
    item: ItemOf<AnyTypes>;
    class?: HTMLAttributes["class"];
}>();

const { model } = useTree<AnyTypes, readonly [CheckboxesFeature]>();
const { state } = useTreeItem(() => props.item);

function toggle() {
    model.run("item.toggle-check", { itemId: props.item.id });
}

// the box is a span with no tab stop: a press lands on the item. A false
// `disabled` is left off the span, as React leaves it off (Vue would write
// `disabled="false"` on an element that has no such property).
function box(attributes: Record<string, unknown>): Record<string, unknown> {
    const { tabindex: _tabindex, tabIndex: _tabIndex, disabled, ...rest } = attributes;
    return disabled ? { ...rest, disabled } : rest;
}
</script>

<template>
    <CheckboxBox.Root
        data-slot="tree-checkbox"
        data-tree-no-drag=""
        aria-hidden="true"
        :checked="state.checked"
        :indeterminate="state.indeterminate"
        :disabled="state.disabled"
        :class="props.class"
        @checked-change="toggle"
    >
        <template #render="{ props: attributes, children }">
            <span v-bind="box(attributes)"><component :is="children" /></span>
        </template>
        <CheckboxBox.Indicator />
    </CheckboxBox.Root>
</template>
