<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// NodesSelection — the rectangle around the selected nodes (`selection()`), inside the
// Viewport: it drags them together, and with `keyboard()` takes focus —
// name it (`aria-label`, "Selected nodes").
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.NodesSelection
        data-slot="flow-nodes-selection"
        :class="cn(graph.nodesSelection(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.NodesSelection>
</template>
