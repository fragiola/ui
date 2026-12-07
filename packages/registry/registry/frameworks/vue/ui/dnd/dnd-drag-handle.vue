<script setup lang="ts">
import {
    DragHandle as DragHandlePrimitive,
    type DraggableState,
} from "@fragiola/dnd-vue/draggable";
import { GripVerticalIcon } from "@lucide/vue";
import type { Component, HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// DragHandle — inside a draggable, sortable or swappable element, the only
// place its drag starts, and its tab stop. With no child and no `as`, it is
// a grip button named "Move" unless the consumer names it — say what it
// moves ("Move Report"). A child the app gives (or `as`) is the handle
// instead, and names itself.
const props = withDefaults(
    defineProps<{
        /** The tag or component to render when there is no child; the slot is its content. */
        as?: string | Component;
        /**
         * The default grip's name (default "Move"): say what it moves ("Move Report"). Only
         * the grip takes it: a child or `as` given names itself.
         */
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Move" },
);

defineSlots<{ default?: (scope: { state: DraggableState }) => unknown }>();
</script>

<template>
    <DragHandlePrimitive :as="props.as" :class="cn(drag.handle(), props.class)" v-slot="scope">
        <slot v-bind="scope">
            <button v-if="props.as === undefined" type="button" data-slot="dnd-drag-handle" :aria-label="props.ariaLabel">
                <GripVerticalIcon aria-hidden="true" />
            </button>
        </slot>
    </DragHandlePrimitive>
</template>
