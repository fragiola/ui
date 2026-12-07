<script setup lang="ts">
import { type DropItem, GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// Anything on the page that brings a new item in. Outside the root it takes
// the grid's `grid-layout-ref`. Name it (`aria-label`) when its text does
// not. `item-id`, `data`, `@drop` and the rest fall through.
const props = defineProps<{
    /** The item it brings in: its size and constraints. */
    item: DropItem;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <GridLayoutPrimitive.DragSource :item="props.item" data-slot="grid-layout-drag-source" :class="cn(tile.dragSource(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </GridLayoutPrimitive.DragSource>
</template>
