<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// EdgeLabel — an edge's label: HTML at the path's label point, in the edges' HTML
// layer.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.EdgeLabel
        data-slot="flow-edge-label"
        :class="cn(graph.edgeLabel(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.EdgeLabel>
</template>
