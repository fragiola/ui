<script setup lang="ts">
import { MiniMapNode as MiniMapNodePrimitive } from "@fragiola/flow-vue/minimap";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// MiniMapNode — a node in the minimap: its box, `ring` while selected.
const props = defineProps<{
    nodeId: string;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <MiniMapNodePrimitive
        data-slot="flow-minimap-node"
        :node-id="props.nodeId"
        :class="cn(graph.minimapNode(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MiniMapNodePrimitive>
</template>
