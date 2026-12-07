<script setup lang="ts">
import { MiniMap as MiniMapPrimitive } from "@fragiola/flow-vue/minimap";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";
import MiniMapMask from "./flow-minimap-mask.vue";
import MiniMapNode from "./flow-minimap-node.vue";

// MiniMap — a small map of the flow (`minimap()` in the Root's features),
// raised at the canvas's bottom end corner; a drag on it pans and its wheel
// zooms the flow. Inside the Root, outside the Viewport. Its size is
// `width` × `height` pixels (200 × 150). An `img` of the flow: "Minimap"
// unless named. It draws a MiniMapNode per node, then the MiniMapMask —
// these styled ones — unless its default slot (`v-slot="{ view }"`) draws
// its own. `inverse-pan`, `zoom-step` and `@click` fall through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MiniMapPrimitive
        data-slot="flow-minimap"
        role="img"
        aria-label="Minimap"
        :class="cn(graph.minimap(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="{ view }">
            <slot :view="view">
                <MiniMapNode v-for="entry in view.nodes" :key="entry.nodeId" :node-id="entry.nodeId" />
                <MiniMapMask />
            </slot>
        </template>
    </MiniMapPrimitive>
</template>
