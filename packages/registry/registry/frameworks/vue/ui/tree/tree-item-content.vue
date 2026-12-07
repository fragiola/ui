<script setup lang="ts">
import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// An item's row: what a press selects and a drag starts from.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TreePrimitive.ItemContent data-slot="tree-item-content" :class="cn(tree.row(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TreePrimitive.ItemContent>
</template>
