<script setup lang="ts">
import {
    Draggable as DraggablePrimitive,
    type DraggableState,
} from "@fragiola/dnd-vue/draggable";
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// Draggable — makes its one child draggable, by pointer and keyboard (Space
// or Enter, the arrows, Escape). Name the child (`aria-label`, or its text).
// The options and the listeners fall through; `:translate="false"`
// (an overlay shows the drag) adds `placeholder` after the member: the
// source stays in place, dimmed, with no lift.
const props = withDefaults(
    defineProps<{
        id: string | number;
        translate?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { translate: undefined },
);

defineSlots<{ default?: (scope: { state: DraggableState }) => unknown }>();
</script>

<template>
    <DraggablePrimitive
        :id="props.id"
        :translate="props.translate"
        :class="cn(drag.draggable(), props.translate === false && drag.placeholder(), props.class)"
        v-slot="scope"
    >
        <slot v-bind="scope" />
    </DraggablePrimitive>
</template>
