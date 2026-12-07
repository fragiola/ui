<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// Where the held item would land, inside the root after the items: rendered
// only during a gesture.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <GridLayoutPrimitive.Placeholder data-slot="grid-layout-placeholder" :class="cn(tile.placeholder(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </GridLayoutPrimitive.Placeholder>
</template>
