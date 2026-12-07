<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive, type ResizeSide } from "@fragiola/grid-layout-vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// A side or corner its item is resized from (`side`: `top`, `bottom`,
// `start`, `end` or a corner). Pointer only — the keyboard resizes a grabbed
// item with Shift + arrows — so it takes no focus and needs no name.
// It draws the handle's mark (`tile.resizeMark`) unless the consumer gives
// a default slot of its own.
const props = defineProps<{
    side: ResizeSide;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <GridLayoutPrimitive.ResizeHandle :side="props.side" data-slot="grid-layout-resize-handle" :class="cn(tile.resizeHandle(), props.class)">
        <template #default="scope">
            <slot v-bind="scope"><span data-slot="grid-layout-resize-mark" aria-hidden="true" :class="tile.resizeMark()" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </GridLayoutPrimitive.ResizeHandle>
</template>
