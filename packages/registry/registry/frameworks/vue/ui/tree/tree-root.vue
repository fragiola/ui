<script setup lang="ts">
import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// The tree (`role="tree"`). Name it: `aria-label` or `aria-labelledby`.
// `model`, `default-tree`, `features`, `announce`, `tree-ref`, the
// `v-model:*-item-ids` lists and the other props fall through to the
// package's Tree.Root (typed by a registry through the package's
// `typedTree<Types, typeof features>()`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TreePrimitive.Root data-slot="tree" :class="cn(tree.root(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TreePrimitive.Root>
</template>
