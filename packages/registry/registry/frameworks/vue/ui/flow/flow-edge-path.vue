<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// EdgePath — an edge's line: the engine's path for its edge (the enclosing Edge's, or
// `edge-id`). Its default slot renders inside the `<path>` (an `<animate>`,
// a `<title>`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.EdgePath
        data-slot="flow-edge-path"
        :class="cn(graph.edgePath(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.EdgePath>
</template>
