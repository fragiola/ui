<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// The grid's background: one element per cell, placed by the engine, before
// the items so it is drawn under them. `class` applies to each cell; the
// default slot gets `{ cell }` (`rows` falls through).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <GridLayoutPrimitive.Cells data-slot="grid-layout-cells" :class="cn(tile.cells(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </GridLayoutPrimitive.Cells>
</template>
