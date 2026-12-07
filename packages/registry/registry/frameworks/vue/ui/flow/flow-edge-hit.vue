<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// EdgeHit — an edge's hit area: the same path, transparent and wide (the
// package hits the visible stroke only). Before the EdgePath, so it is
// under it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.EdgePath
        data-slot="flow-edge-hit"
        aria-hidden="true"
        :class="cn(graph.edgeHit(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.EdgePath>
</template>
