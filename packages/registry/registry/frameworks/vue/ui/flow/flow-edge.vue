<script setup lang="ts" generic="T extends FlowTypes = AnyTypes">
import {
    type AnyTypes,
    Flow as FlowPrimitive,
    type FlowEdge,
    type FlowTypes,
} from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";
import EdgeHit from "./flow-edge-hit.vue";
import EdgePath from "./flow-edge-path.vue";

// Edge — an edge, an SVG group; `edge` is the one the Edges' slot gives.
// Its default slot (given `{ state }`) defaults to a wide transparent hit
// area under the EdgePath (EdgeHit, ./layout.ts); give your own to draw
// another path, a label or the reconnect anchors.
const props = defineProps<{
    edge: FlowEdge<T>;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.Edge
        data-slot="flow-edge"
        :edge="props.edge"
        :class="cn(graph.edge(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope">
                <EdgeHit />
                <EdgePath />
            </slot>
        </template>
    </FlowPrimitive.Edge>
</template>
