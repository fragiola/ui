<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Panel — a panel of the app's over the canvas (a legend, a list of nodes
// to add): inside the Root, outside the Viewport, at its top start corner
// unless placed by its class. It marks itself so that a press on it pans
// nothing and its wheel scrolls it, not the view (`data-flow-no-gesture`,
// `data-flow-no-wheel`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="flow-panel"
        data-flow-no-gesture=""
        data-flow-no-wheel=""
        :class="cn(graph.panel(), props.class)"
    >
        <slot />
    </div>
</template>
