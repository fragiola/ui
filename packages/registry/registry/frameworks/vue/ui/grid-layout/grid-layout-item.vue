<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// An item, as a card: a `group`, so its name is read. Name it
// (`aria-label`): the primitives set no text.
const props = defineProps<{
    itemId: string;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <GridLayoutPrimitive.Item :item-id="props.itemId" data-slot="grid-layout-item" role="group" :class="cn(tile.item(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </GridLayoutPrimitive.Item>
</template>
