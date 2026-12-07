<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// NodeToolbar — a node's toolbar, beside it while it is selected (or `open`): put
// buttons in it. Inside its Node, or given a `node-id` or `node-ids`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.NodeToolbar
        data-slot="flow-node-toolbar"
        :class="cn(graph.toolbar(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.NodeToolbar>
</template>
