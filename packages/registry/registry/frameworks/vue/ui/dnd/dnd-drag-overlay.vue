<script setup lang="ts">
import { type DragOperation, DragOverlay as DragOverlayPrimitive } from "@fragiola/dnd-vue";
import type { Component, HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// DragOverlay — what follows the pointer while a drag runs, teleported into
// the document's body: a lifted card with the app's content (the default
// slot, given the drag: `v-slot="{ operation }"`). Rendered only during a
// drag; give the sources `:translate="false"` so they stay in place
// meanwhile. `scope`, `space` and `document` fall through; `as` replaces
// the box.
const props = defineProps<{
    as?: string | Component;
    class?: HTMLAttributes["class"];
}>();

defineSlots<{ default?: (scope: { operation: DragOperation }) => unknown }>();
</script>

<template>
    <DragOverlayPrimitive v-if="props.as === undefined" data-slot="dnd-drag-overlay" :class="cn(drag.overlay(), props.class)" v-slot="scope">
        <slot v-bind="scope" />
    </DragOverlayPrimitive>
    <DragOverlayPrimitive v-else :as="props.as" :class="cn(drag.overlay(), props.class)" v-slot="scope">
        <slot v-bind="scope" />
    </DragOverlayPrimitive>
</template>
