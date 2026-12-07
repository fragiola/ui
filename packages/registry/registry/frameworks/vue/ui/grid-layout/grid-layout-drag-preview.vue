<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import { defineComponent, type HTMLAttributes, onBeforeUnmount, shallowRef, watchEffect } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// What follows the pointer while it brings a new item: rendered only then.
// A refused drop turns it danger, from its state, last (read in the default
// slot as Root does). Its default slot gets `{ state }` (React's children
// function); `grid-layout-ref`, `as` and the `#render` slot fall through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const refused = shallowRef(false);

/** Reports the preview's `refused` to this part; renders nothing. */
const RefusedProbe = defineComponent({
    props: { value: { type: Boolean, required: true } },
    setup(probe) {
        watchEffect(() => {
            refused.value = probe.value;
        });
        onBeforeUnmount(() => {
            refused.value = false;
        });
        return () => null;
    },
});
</script>

<template>
    <GridLayoutPrimitive.DragPreview data-slot="grid-layout-drag-preview" :class="cn(tile.dragPreview(), props.class, refused && tile.refused())">
        <template #default="scope">
            <RefusedProbe :value="scope.state.refused" />
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </GridLayoutPrimitive.DragPreview>
</template>
