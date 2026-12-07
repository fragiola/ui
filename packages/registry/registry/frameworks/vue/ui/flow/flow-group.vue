<script setup lang="ts" generic="T extends FlowTypes = AnyTypes">
import {
    type AnyTypes,
    Flow as FlowPrimitive,
    type FlowNode,
    type FlowTypes,
} from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Group — a sub-flow's parent node (`subflows()`): the package's Node as a
// dashed region, the size the document gives it (no element marks a parent
// node, so the app picks the part for the node it draws as a group). Draw
// it before its children in the Nodes' list, so it is under them. A
// `group`: name it with `aria-label`, or its GroupLabel's text does.
const props = defineProps<{
    node: FlowNode<T>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.Node
        data-slot="flow-group"
        role="group"
        :node="props.node"
        :class="cn(graph.group(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Node>
</template>
