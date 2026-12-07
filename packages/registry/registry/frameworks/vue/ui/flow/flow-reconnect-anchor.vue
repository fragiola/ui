<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// ReconnectAnchor — where an edge's `end` (source or target) is grabbed to move it
// (`reconnection()`), inside its Edge after the path.
const props = defineProps<{
    end: "source" | "target";
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <FlowPrimitive.ReconnectAnchor
        data-slot="flow-reconnect-anchor"
        :end="props.end"
        :class="cn(graph.reconnectAnchor(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.ReconnectAnchor>
</template>
