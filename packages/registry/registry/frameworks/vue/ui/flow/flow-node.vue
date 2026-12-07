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

// Node — a node, as a card: a `group` (the package sets no role) — name it
// with `aria-label` when its text does not. `node` is the one the Nodes'
// slot gives; its Handles go in the default slot, which gets `{ state }`.
const props = defineProps<{
    node: FlowNode<T>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.Node
        data-slot="flow-node"
        role="group"
        :node="props.node"
        :class="cn(graph.node(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Node>
</template>
