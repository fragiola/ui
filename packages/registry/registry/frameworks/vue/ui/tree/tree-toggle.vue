<script setup lang="ts">
import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import { ChevronRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { iconSize } from "#/atoms/icon";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// The expand / collapse affordance: a chevron unless given a default slot.
// Hidden from assistive technology by the package (the item says
// `aria-expanded`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TreePrimitive.Toggle data-slot="tree-toggle" :class="cn(tree.toggle(), props.class)">
        <template #default="scope">
            <slot v-bind="scope"><ChevronRightIcon :class="iconSize.buttonSm" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </TreePrimitive.Toggle>
</template>
