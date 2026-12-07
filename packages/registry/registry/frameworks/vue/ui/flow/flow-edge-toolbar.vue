<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// EdgeToolbar — an edge's toolbar, at its label point (or an end, `position`) while it is
// selected (or `open`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.EdgeToolbar
        data-slot="flow-edge-toolbar"
        :class="cn(graph.toolbar(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.EdgeToolbar>
</template>
