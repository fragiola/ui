<script setup lang="ts">
import { type AnyTypes, type ItemOf, Tree as TreePrimitive } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// An item (`role="treeitem"`): its row (ItemContent) and its children
// (Group). Its `item` takes an item of any registry (React's
// `Tree.Item<T>`: a template cannot pass a type argument).
const props = defineProps<{
    item: ItemOf<AnyTypes>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <TreePrimitive.Item :item="props.item" data-slot="tree-item" :class="cn(tree.item(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TreePrimitive.Item>
</template>
