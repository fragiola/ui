<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import { GripVertical } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// Where its item drags from, and the item's tab stop: a button described
// as a drag handle (Space or Enter grabs its item), with a grip icon unless
// given a default slot. "Move" unless the consumer names it — say what it
// moves ("Move Revenue").
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <GridLayoutPrimitive.DragHandle
        data-slot="grid-layout-drag-handle"
        role="button"
        aria-roledescription="drag handle"
        aria-label="Move"
        :class="cn(tile.dragHandle(), props.class)"
    >
        <template #default="scope">
            <slot v-bind="scope"><GripVertical aria-hidden="true" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </GridLayoutPrimitive.DragHandle>
</template>
