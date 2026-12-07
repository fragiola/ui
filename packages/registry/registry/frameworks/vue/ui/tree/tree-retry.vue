<script setup lang="ts">
import { type AnyTypes, type ItemOf, useTree } from "@fragiola/tree-vue";
import type { AsyncChildrenFeature } from "@fragiola/tree-vue/async-children";
import { type HTMLAttributes, mergeProps, useAttrs } from "vue";
import { Clickable } from "#/atoms/clickable";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// Loads an item's children again (`engine.run("load-children")`). Named
// "Retry loading <label>" unless given an `aria-label`; its words are the
// default slot ("Retry" unless given). A consumer's `@click` runs first.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    /** The item whose children it loads again. */
    item: ItemOf<AnyTypes>;
    class?: HTMLAttributes["class"];
}>();

const attrs = useAttrs();
const { engine } = useTree<AnyTypes, readonly [AsyncChildrenFeature]>();

function retry() {
    engine.run("load-children", { itemId: props.item.id });
}
</script>

<template>
    <Clickable.Button
        data-slot="tree-retry"
        variant="ghost"
        size="sm"
        v-bind="mergeProps({ 'aria-label': `Retry loading ${props.item.label}` }, attrs, { onClick: retry })"
        :class="cn(tree.retry(), props.class)"
    >
        <slot>Retry</slot>
    </Clickable.Button>
</template>
